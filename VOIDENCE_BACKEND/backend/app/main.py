from datetime import datetime, timezone
from contextlib import asynccontextmanager
import os
import time
from fastapi import FastAPI, Request, Response, status
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware
from app.core.config import settings
from app.core.constants import VerificationStatus, StorageLayer
from app.core.database import init_db, SessionLocal
from app.services.inventory_service import InventoryService
from app.api.v1 import api_router

class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """
    Enterprise Cybersecurity Middleware:
    Applies defensive HTTP response headers to harden the platform against clickjacking,
    MIME sniffing, cross-site scripting, and unauthorized framing, and records latency.
    """
    async def dispatch(self, request: Request, call_next):
        start_time = time.perf_counter()
        response: Response = await call_next(request)
        process_time_ms = round((time.perf_counter() - start_time) * 1000, 2)
        
        # Defensive Security Headers
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        response.headers["Permissions-Policy"] = "geolocation=(), camera=(), microphone=()"
        response.headers["Content-Security-Policy"] = "default-src 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'"
        response.headers["X-Audit-Response-Time-Ms"] = str(process_time_ms)
        response.headers["X-Platform-Identity"] = "VOIDENCE-AUDIT-v0.1"
        return response


class CsrfMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        if request.method in {"POST", "PUT", "PATCH", "DELETE"}:
            if request.cookies.get("voidence_session"):
                csrf_cookie = request.cookies.get("voidence_csrf")
                csrf_header = request.headers.get("X-CSRF-Token")
                if not csrf_cookie or not csrf_header or csrf_cookie != csrf_header:
                    return Response(
                        content='{"detail":"CSRF validation failed."}',
                        status_code=status.HTTP_403_FORBIDDEN,
                        media_type="application/json",
                    )
        return await call_next(request)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup initializes schema only. Synthetic fixtures are never loaded in production.
    try:
        init_db()
    except Exception as e:
        print(f"[VOIDENCE Startup Warning] DB Initialization error: {e}")
    
    yield
    # Teardown logic (if any)

def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.PROJECT_NAME,
        description=f"{settings.PROJECT_TITLE}. Deletion Is Not Proof. Verification Is.",
        version=settings.VERSION,
        docs_url="/docs",
        redoc_url="/redoc",
        lifespan=lifespan,
    )

    # Configure CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Attach Enterprise Security Headers Middleware
    app.add_middleware(SecurityHeadersMiddleware)
    app.add_middleware(CsrfMiddleware)

    # Include API Routers under /api/v1
    app.include_router(api_router, prefix=settings.API_V1_STR)

    @app.get("/", tags=["System Information"])
    async def root():
        return {
            "platform": settings.PROJECT_NAME,
            "title": settings.PROJECT_TITLE,
            "primary_tagline": "Verify Beyond Deletion.",
            "secondary_tagline": "Deletion Is Not Proof. Verification Is.",
            "version": settings.VERSION,
            "environment": settings.ENVIRONMENT,
            "status": "OPERATIONAL",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }

    @app.get("/health", status_code=status.HTTP_200_OK, tags=["System Health"])
    async def health_check():
        return {
            "status": "HEALTHY",
            "environment": settings.ENVIRONMENT,
            "database_url_configured": bool(settings.DATABASE_URL),
            "chroma_directory": settings.CHROMA_PERSIST_DIRECTORY,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }

    @app.get(f"{settings.API_V1_STR}/system/status-glossary", tags=["Verification Glossary"])
    async def get_status_glossary():
        """
        Returns standardized descriptions and cybersecurity definitions for all verification statuses.
        """
        return {
            "statuses": {
                VerificationStatus.VERIFIED.value: {
                    "label": "Verified Purged",
                    "definition": "Target layer was queried across defined access parameters and no trace was detectable.",
                    "caveat": "Does not imply physical disk sector wiping.",
                    "semantic_color": "muted_green",
                },
                VerificationStatus.RESIDUAL_FOUND.value: {
                    "label": "Residual Data Detected",
                    "definition": "Synthetic test record or embedding remains retrievable in target layer after deletion.",
                    "caveat": "High severity finding. Cross-layer propagation failure.",
                    "semantic_color": "muted_red",
                },
                VerificationStatus.INCONCLUSIVE.value: {
                    "label": "Inconclusive Result",
                    "definition": "Verification executed, but connectivity timeout or schema ambiguity prevented determination.",
                    "caveat": "Requires adapter inspection and test re-run.",
                    "semantic_color": "muted_amber",
                },
                VerificationStatus.NOT_TESTED.value: {
                    "label": "Not Tested",
                    "definition": "Storage layer is registered in inventory but was omitted from this verification run.",
                    "caveat": "Baseline initial state.",
                    "semantic_color": "muted_text",
                },
                VerificationStatus.NOT_FOUND_IN_TESTED_LAYER.value: {
                    "label": "Not Found In Layer",
                    "definition": "Record is absent in target layer, but initial existence could not be confirmed.",
                    "caveat": "Distinguishes between 'confirmed purged' and 'never placed here'.",
                    "semantic_color": "silver",
                },
            },
            "monitored_storage_layers": [layer.value for layer in StorageLayer],
        }

    return app

app = create_app()
