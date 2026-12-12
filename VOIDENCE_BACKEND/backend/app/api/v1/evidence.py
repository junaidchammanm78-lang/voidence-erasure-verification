from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.evidence import EvidenceRecordRead, EvidenceVerificationResponse
from app.schemas.common import StatusMessage
from app.services.evidence_service import EvidenceService
from app.models.user import User
from app.models.data_record import DataRecord
from app.models.evidence import EvidenceRecord
from app.api.v1.auth import get_current_user

router = APIRouter(prefix="/evidence", tags=["Cryptographic Evidence Centre"])

@router.get("/", response_model=List[EvidenceRecordRead])
async def list_evidence_records(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """
    List sealed SHA-256 evidence records.
    """
    return [
        item for item in EvidenceService.list_evidence(db)
        if (db.query(DataRecord).filter(DataRecord.record_id == item.record_id).first() or None)
        and db.query(DataRecord).filter(DataRecord.record_id == item.record_id, DataRecord.user_id == current_user.id).first()
    ]

@router.get("/{evidence_id}", response_model=EvidenceRecordRead)
async def get_evidence_record(evidence_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """
    Retrieve full canonical payload and SHA-256 non-repudiation signature.
    """
    evidence = EvidenceService.get_evidence(db, evidence_id)
    record = db.query(DataRecord).filter(DataRecord.record_id == evidence.record_id if evidence else "").first()
    if not evidence or not record or record.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Evidence record '{evidence_id}' not found.",
        )
    return EvidenceRecordRead.model_validate(evidence)

@router.post("/{evidence_id}/verify", response_model=EvidenceVerificationResponse)
async def verify_evidence_hash(evidence_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    evidence = EvidenceService.get_evidence(db, evidence_id)
    record = db.query(DataRecord).filter(DataRecord.record_id == evidence.record_id if evidence else "").first()
    if not evidence or not record or record.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Evidence record could not be found.")
    """
    Recomputes SHA-256 digest of canonical JSON payload to confirm absence of tampering.
    """
    try:
        res = EvidenceService.verify_integrity(db, evidence_id)
        return EvidenceVerificationResponse(**res)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

@router.post("/{evidence_id}/simulate-tamper", response_model=StatusMessage)
async def simulate_evidence_tamper(evidence_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    evidence = EvidenceService.get_evidence(db, evidence_id)
    record = db.query(DataRecord).filter(DataRecord.record_id == evidence.record_id if evidence else "").first()
    if not evidence or not record or record.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Evidence record could not be found.")
    """
    Educational demonstration: Intentionally modifies payload in isolated sandbox
    to demonstrate SHA-256 tamper alert detection.
    """
    try:
        res = EvidenceService.simulate_tamper(db, evidence_id)
        return StatusMessage(success=True, message=res["message"], detail=res["status"])
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

@router.get("/{evidence_id}/export")
async def export_evidence_bundle(evidence_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    evidence = EvidenceService.get_evidence(db, evidence_id)
    record = db.query(DataRecord).filter(DataRecord.record_id == evidence.record_id if evidence else "").first()
    if not evidence or not record or record.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Evidence record could not be found.")
    """
    Exports signed audit manifest for external regulatory/research review.
    """
    try:
        return EvidenceService.export_manifest(db, evidence_id)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
