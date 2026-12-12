from fastapi import APIRouter
from app.api.v1.auth import router as auth_router
from app.api.v1.inventory import router as inventory_router
from app.api.v1.deletion import router as deletion_router
from app.api.v1.storage import router as storage_router
from app.api.v1.verification import router as verification_router
from app.api.v1.retrieval import router as retrieval_router
from app.api.v1.resurrection import router as resurrection_router
from app.api.v1.evidence import router as evidence_router
from app.api.v1.analytics import router as analytics_router

api_router = APIRouter()
api_router.include_router(auth_router)
api_router.include_router(inventory_router)
api_router.include_router(deletion_router)
api_router.include_router(storage_router)
api_router.include_router(verification_router)
api_router.include_router(retrieval_router)
api_router.include_router(resurrection_router)
api_router.include_router(evidence_router)
api_router.include_router(analytics_router)
