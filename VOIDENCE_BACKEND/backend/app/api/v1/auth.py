import secrets
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from jose import jwt
from sqlalchemy import or_
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.security import (
    constant_time_secret_equal,
    create_access_token,
    decode_access_token,
    generate_otp,
    get_password_hash,
    hash_secret,
    normalize_email,
    normalize_phone,
    validate_password,
    verify_password,
)
from app.models.session import UserSession
from app.models.user import User
from app.models.verification_code import VerificationCode
from app.schemas.user import (
    AuthenticatedResponse,
    LoginRequest,
    OTPRequest,
    PasswordResetConfirm,
    PasswordResetRequest,
    RegistrationRequest,
    RegistrationResponse,
    UserRead,
    VerifyOTPRequest,
)
from app.services.audit_service import AuditService
from app.services.notification_service import NotificationService

router = APIRouter(prefix="/auth", tags=["Account Authentication"])


def _get_user_by_contact(db: Session, email: str | None = None, phone: str | None = None) -> User | None:
    if email:
        return db.query(User).filter(User.normalized_email == normalize_email(email)).first()
    if phone:
        return db.query(User).filter(User.normalized_phone == normalize_phone(phone)).first()
    return None


def _mask_destination(destination: str) -> str:
    if "@" in destination:
        name, domain = destination.rsplit("@", 1)
        return f"{name[:2]}***@{domain}" if len(name) > 2 else f"***@{domain}"
    if len(destination) > 4:
        return f"***{destination[-4:]}"
    return "***"


async def _issue_otp(db: Session, user: User, destination: str, purpose: str) -> VerificationCode:
    cutoff = datetime.now(timezone.utc) - timedelta(seconds=settings.OTP_RESEND_COOLDOWN_SECONDS)
    recent = (
        db.query(VerificationCode)
        .filter(
            VerificationCode.user_id == user.id,
            VerificationCode.destination == destination,
            VerificationCode.purpose == purpose,
            VerificationCode.created_at >= cutoff,
            VerificationCode.consumed_at.is_(None),
        )
        .order_by(VerificationCode.created_at.desc())
        .first()
    )
    if recent:
        raise HTTPException(status_code=429, detail="Please wait before requesting another code.")

    code = generate_otp()
    record = VerificationCode(
        user_id=user.id,
        destination=destination,
        code_hash=hash_secret(code),
        purpose=purpose,
        expires_at=datetime.now(timezone.utc) + timedelta(minutes=settings.OTP_EXPIRY_MINUTES),
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    if "@" in destination:
        await NotificationService.send_email(
            destination,
            "Your VOIDENCE verification code",
            f"Your verification code is {code}. It expires in {settings.OTP_EXPIRY_MINUTES} minutes.",
        )
    else:
        await NotificationService.send_sms(
            destination,
            f"Your VOIDENCE verification code is {code}. It expires in {settings.OTP_EXPIRY_MINUTES} minutes.",
        )
    return record


def _set_session_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        key="voidence_session",
        value=token,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite=settings.COOKIE_SAMESITE,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path="/",
    )


@router.post("/register", response_model=RegistrationResponse, status_code=status.HTTP_201_CREATED)
async def register(payload: RegistrationRequest, db: Session = Depends(get_db)):
    password_error = validate_password(payload.password)
    if password_error:
        raise HTTPException(status_code=400, detail=password_error)

    try:
        normalized_email = normalize_email(str(payload.email)) if payload.email else None
        normalized_phone = normalize_phone(payload.phone) if payload.phone else None
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    if payload.accept_terms is False:
        raise HTTPException(status_code=400, detail="Terms acceptance is required.")

    existing = db.query(User).filter(
        or_(
            User.normalized_email == normalized_email if normalized_email else False,
            User.normalized_phone == normalized_phone if normalized_phone else False,
        )
    ).first()
    if existing:
        raise HTTPException(status_code=409, detail="An account already uses this email address or phone number.")

    user = User(
        email=normalized_email,
        phone=normalized_phone,
        normalized_email=normalized_email,
        normalized_phone=normalized_phone,
        hashed_password=get_password_hash(payload.password),
        full_name=payload.full_name.strip(),
        role="auditor",
        email_verified=False,
        phone_verified=False,
        is_active=True,
    )
    db.add(user)
    try:
        db.commit()
        db.refresh(user)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="An account already uses this email address or phone number.")

    destination = normalized_email or normalized_phone
    try:
        await _issue_otp(db, user, destination, "ACCOUNT_VERIFICATION")
    except (HTTPException, RuntimeError) as exc:
        detail = exc.detail if isinstance(exc, HTTPException) else "Verification delivery is temporarily unavailable."
        raise HTTPException(status_code=503 if not isinstance(exc, HTTPException) else exc.status_code, detail=detail)

    AuditService.log_event(
        db=db,
        event_type="ACCOUNT_REGISTERED",
        resource_type="USER",
        resource_id=user.id,
        action_details={"destination_type": "email" if normalized_email else "phone"},
        actor_id=user.id,
    )
    return RegistrationResponse(
        success=True,
        message="Account created. Enter the verification code sent to your contact.",
        verification_destination=_mask_destination(destination),
    )


@router.post("/request-login-code")
async def request_login_code(payload: OTPRequest, db: Session = Depends(get_db)):
    try:
        normalized_email = normalize_email(str(payload.email)) if payload.email else None
        normalized_phone = normalize_phone(payload.phone) if payload.phone else None
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid contact information.")

    user = _get_user_by_contact(db, normalized_email, normalized_phone)
    if user and user.is_active:
        verified = user.email_verified if normalized_email else user.phone_verified
        if verified:
            destination = normalized_email or normalized_phone
            try:
                await _issue_otp(db, user, destination, "LOGIN")
            except HTTPException:
                raise
            except RuntimeError:
                raise HTTPException(status_code=503, detail="Verification service is temporarily unavailable.")
    return {"success": True, "message": "If the account is eligible, a verification code has been sent."}


@router.post("/verify-login-code", response_model=AuthenticatedResponse)
async def verify_login_code(payload: VerifyOTPRequest, response: Response, db: Session = Depends(get_db)):
    normalized_email = normalize_email(str(payload.email)) if payload.email else None
    normalized_phone = normalize_phone(payload.phone) if payload.phone else None
    user = _get_user_by_contact(db, normalized_email, normalized_phone)
    if not user:
        raise HTTPException(status_code=401, detail="Verification could not be completed.")

    destination = normalized_email or normalized_phone
    record = (
        db.query(VerificationCode)
        .filter(
            VerificationCode.user_id == user.id,
            VerificationCode.destination == destination,
            VerificationCode.purpose == payload.purpose,
            VerificationCode.consumed_at.is_(None),
        )
        .order_by(VerificationCode.created_at.desc())
        .first()
    )
    if not record:
        raise HTTPException(status_code=401, detail="Verification could not be completed.")
    if record.expires_at <= datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="The verification code has expired.")
    if record.attempts >= settings.OTP_MAX_ATTEMPTS:
        raise HTTPException(status_code=429, detail="Too many attempts. Request a new code.")

    record.attempts += 1
    if not constant_time_secret_equal(record.code_hash, hash_secret(payload.code)):
        db.commit()
        raise HTTPException(status_code=401, detail="The verification code is incorrect.")

    record.consumed_at = datetime.now(timezone.utc)
    if payload.purpose == "ACCOUNT_VERIFICATION":
        if normalized_email:
            user.email_verified = True
        else:
            user.phone_verified = True
    db.commit()

    if payload.purpose == "LOGIN" and not (
        user.email_verified if normalized_email else user.phone_verified
    ):
        raise HTTPException(status_code=403, detail="Verify this contact before signing in.")

    session_id = secrets.token_urlsafe(32)
    session = UserSession(
        user_id=user.id,
        session_hash=hash_secret(session_id),
        expires_at=datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES),
    )
    db.add(session)
    db.commit()
    db.refresh(session)

    token = create_access_token(subject=user.id, session_id=session_id)
    _set_session_cookie(response, token)
    response.set_cookie(
        key="voidence_csrf",
        value=secrets.token_urlsafe(32),
        httponly=False,
        secure=settings.COOKIE_SECURE,
        samesite=settings.COOKIE_SAMESITE,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path="/",
    )
    AuditService.log_event(
        db=db,
        event_type="AUTH_VERIFICATION_SUCCESS",
        resource_type="USER",
        resource_id=user.id,
        action_details={"purpose": payload.purpose},
        actor_id=user.id,
    )
    return AuthenticatedResponse(user=UserRead.model_validate(user))


@router.post("/login")
async def login(payload: LoginRequest, db: Session = Depends(get_db)):
    normalized_email = normalize_email(str(payload.email)) if payload.email else None
    normalized_phone = normalize_phone(payload.phone) if payload.phone else None
    user = _get_user_by_contact(db, normalized_email, normalized_phone)

    if not user or not verify_password(payload.password, user.hashed_password):
        if user:
            user.failed_login_attempts = (user.failed_login_attempts or 0) + 1
            if user.failed_login_attempts >= 5:
                user.locked_until = datetime.now(timezone.utc) + timedelta(minutes=15)
            db.commit()
        raise HTTPException(status_code=401, detail="Email or password is incorrect.")

    if user.locked_until and user.locked_until > datetime.now(timezone.utc):
        raise HTTPException(status_code=429, detail="Account temporarily locked. Try again later.")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="This account is not active.")

    verified = user.email_verified if normalized_email else user.phone_verified
    if not verified:
        raise HTTPException(status_code=403, detail="Verify this contact before signing in.")

    destination = normalized_email or normalized_phone
    try:
        await _issue_otp(db, user, destination, "LOGIN")
    except HTTPException:
        raise
    except RuntimeError:
        raise HTTPException(status_code=503, detail="Verification service is temporarily unavailable.")

    user.failed_login_attempts = 0
    db.commit()
    return {
        "success": True,
        "message": "If the credentials are valid, a verification code has been sent.",
        "verification_destination": _mask_destination(destination),
    }


@router.get("/me", response_model=UserRead)
async def current_user(request: Request, db: Session = Depends(get_db)):
    user = await get_current_user(request, db)
    return UserRead.model_validate(user)


async def get_current_user(request: Request, db: Session = Depends(get_db)) -> User:
    token = request.cookies.get("voidence_session")
    if not token:
        authorization = request.headers.get("Authorization", "")
        if authorization.startswith("Bearer "):
            token = authorization.split(" ", 1)[1]
    payload = decode_access_token(token) if token else None
    if not payload:
        raise HTTPException(status_code=401, detail="Authentication required.")

    session_id = payload.get("sid")
    if not session_id:
        raise HTTPException(status_code=401, detail="Authentication required.")
    session = db.query(UserSession).filter(
        UserSession.session_hash == hash_secret(session_id),
        UserSession.revoked_at.is_(None),
        UserSession.expires_at > datetime.now(timezone.utc),
    ).first()
    if not session:
        raise HTTPException(status_code=401, detail="Session is expired or revoked.")
    user = db.query(User).filter(User.id == payload["sub"], User.is_active == True).first()
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required.")
    return user


@router.post("/logout")
async def logout(request: Request, response: Response, db: Session = Depends(get_db)):
    token = request.cookies.get("voidence_session")
    payload = decode_access_token(token) if token else None
    if payload and payload.get("sid"):
        session = db.query(UserSession).filter(
            UserSession.session_hash == hash_secret(payload["sid"])
        ).first()
        if session:
            session.revoked_at = datetime.now(timezone.utc)
            db.commit()
    response.delete_cookie("voidence_session", path="/")
    response.delete_cookie("voidence_csrf", path="/")
    return {"success": True}


@router.post("/password-reset/request")
async def request_password_reset(payload: PasswordResetRequest, db: Session = Depends(get_db)):
    user = None
    if payload.email:
        user = _get_user_by_contact(db, normalize_email(str(payload.email)), None)
    elif payload.phone:
        user = _get_user_by_contact(db, None, normalize_phone(payload.phone))
    if user:
        destination = user.normalized_email or user.normalized_phone
        try:
            await _issue_otp(db, user, destination, "PASSWORD_RESET")
        except (HTTPException, RuntimeError):
            pass
    return {"success": True, "message": "If the account exists, password reset instructions have been sent."}


@router.post("/password-reset/confirm")
async def confirm_password_reset(payload: PasswordResetConfirm, db: Session = Depends(get_db)):
    password_error = validate_password(payload.password)
    if password_error:
        raise HTTPException(status_code=400, detail=password_error)
    normalized_email = normalize_email(str(payload.email)) if payload.email else None
    normalized_phone = normalize_phone(payload.phone) if payload.phone else None
    user = _get_user_by_contact(db, normalized_email, normalized_phone)
    if not user:
        raise HTTPException(status_code=400, detail="Password reset could not be completed.")
    destination = normalized_email or normalized_phone
    record = db.query(VerificationCode).filter(
        VerificationCode.user_id == user.id,
        VerificationCode.destination == destination,
        VerificationCode.purpose == "PASSWORD_RESET",
        VerificationCode.consumed_at.is_(None),
    ).order_by(VerificationCode.created_at.desc()).first()
    if not record or record.expires_at <= datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Password reset could not be completed.")
    record.attempts += 1
    if record.attempts > settings.OTP_MAX_ATTEMPTS:
        raise HTTPException(status_code=429, detail="Too many attempts.")
    if not constant_time_secret_equal(record.code_hash, hash_secret(payload.code)):
        db.commit()
        raise HTTPException(status_code=400, detail="Password reset could not be completed.")
    record.consumed_at = datetime.now(timezone.utc)
    user.hashed_password = get_password_hash(payload.password)
    user.failed_login_attempts = 0
    user.locked_until = None
    db.commit()
    return {"success": True, "message": "Password updated."}
