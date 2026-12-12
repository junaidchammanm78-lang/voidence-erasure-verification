from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.constants import VerificationStatus
from app.schemas.verification import VerificationRunCreate, VerificationRunRead
from app.schemas.common import PaginatedResponse, StatusMessage
from app.models.verification import VerificationRun
from app.verification.engine import VerificationEngine
from app.adapters.cache_adapter import CacheAdapter
from app.adapters.chroma_adapter import ChromaAdapter
from app.models.user import User
from app.api.v1.auth import get_current_user
from app.models.data_record import DataRecord

router = APIRouter(prefix="/verification", tags=["Cross-Layer Verification Engine"])

@router.post("/run", response_model=VerificationRunRead, status_code=status.HTTP_201_CREATED)
async def execute_verification_run(
    payload: VerificationRunCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Executes a cross-layer residual detection run across PostgreSQL, Cache, and ChromaDB vector store.
    Issues a cryptographically hashed SHA-256 evidence manifest.
    """
    record = db.query(DataRecord).filter(DataRecord.record_id == payload.record_id).first()
    if not record or record.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="The record could not be found.")
    engine = VerificationEngine(db)
    try:
        run = engine.run_verification(
            deletion_request_id=payload.deletion_request_id,
            record_id=payload.record_id,
            triggered_by="auditor_console",
        )
        return VerificationRunRead.model_validate(run)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.get("/runs", response_model=PaginatedResponse[VerificationRunRead])
async def list_verification_runs(
    status_filter: Optional[VerificationStatus] = Query(None, alias="status"),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    List past verification runs and their overall status outcomes.
    """
    query = db.query(VerificationRun).join(DataRecord, VerificationRun.record_id == DataRecord.record_id).filter(DataRecord.user_id == current_user.id)
    if status_filter:
        query = query.filter(VerificationRun.overall_status == status_filter.value)
    
    total = query.count()
    runs = query.order_by(VerificationRun.started_at.desc()).offset((page - 1) * page_size).limit(page_size).all()
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1

    return PaginatedResponse(
        items=[VerificationRunRead.model_validate(r) for r in runs],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )

@router.get("/runs/{run_id}", response_model=VerificationRunRead)
async def get_verification_run(run_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """
    Inspect a specific verification run, including findings for each probed storage tier.
    """
    run = db.query(VerificationRun).filter(VerificationRun.run_id == run_id).first()
    record = db.query(DataRecord).filter(DataRecord.record_id == run.record_id if run else "").first()
    if not run or not record or record.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Verification run '{run_id}' not found.",
        )
    return VerificationRunRead.model_validate(run)

@router.post("/cache/purge/{record_id}", response_model=StatusMessage)
async def purge_cache_key(record_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    record = db.query(DataRecord).filter(DataRecord.record_id == record_id).first()
    if not record or record.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="The record could not be found.")
    """
    Manually evict a residual cache key to verify cache tier remediation.
    """
    adapter = CacheAdapter()
    success = adapter.purge(record_id)
    return StatusMessage(
        success=success,
        message=f"Cache key for '{record_id}' was {'evicted' if success else 'not found'}.",
    )

@router.post("/chroma/purge/{record_id}", response_model=StatusMessage)
async def purge_vector_embedding(record_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    record = db.query(DataRecord).filter(DataRecord.record_id == record_id).first()
    if not record or record.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="The record could not be found.")
    """
    Explicitly purge and unlink a vector embedding from ChromaDB to verify vector remediation.
    """
    adapter = ChromaAdapter()
    success = adapter.purge(record_id)
    return StatusMessage(
        success=success,
        message=f"Vector embedding for '{record_id}' was {'purged from vector space' if success else 'not found in index'}.",
    )

@router.get("/chroma/collections")
async def get_vector_collections(current_user: User = Depends(get_current_user)):
    """
    Returns statistics and active embedding counts for ChromaDB collections.
    """
    adapter = ChromaAdapter()
    return adapter.get_collections_overview()
