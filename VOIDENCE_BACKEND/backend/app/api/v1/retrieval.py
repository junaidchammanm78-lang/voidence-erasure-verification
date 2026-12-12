from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.verification.retrieval_auditor import RetrievalAuditor
from app.models.user import User
from app.api.v1.auth import get_current_user
from app.models.data_record import DataRecord

router = APIRouter(prefix="/retrieval", tags=["Retrieval Path Auditor"])

class RetrievalProbeRequest(BaseModel):
    record_id: str = Field(description="Target synthetic record ID")
    deletion_request_id: Optional[str] = Field(default=None, description="Associated deletion request ID")
    synthetic_query: Optional[str] = Field(default=None, description="Custom adversarial prompt or search query")
    similarity_threshold: Optional[float] = Field(default=0.85, ge=0.5, le=1.0)

class RetrievalProbeResponse(BaseModel):
    retrieval_test_id: str
    deletion_request_id: str
    record_id: str
    query_prompt: str
    verification_status: str
    is_retrievable: bool
    leaked_sources: List[str]
    leaked_payload_preview: Optional[str] = None
    semantic_similarity: float
    retrieval_latency_ms: int
    explanation: str

# In-memory history for local prototyping audit logs
_retrieval_history: List[Dict[str, Any]] = []

@router.post("/probe", response_model=RetrievalProbeResponse, status_code=status.HTTP_200_OK)
async def run_retrieval_probe(
    payload: RetrievalProbeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Simulates user queries targeting deleted records to test for semantic or cache leakage.
    """
    record = db.query(DataRecord).filter(DataRecord.record_id == payload.record_id).first()
    if not record or record.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="The record could not be found.")
    auditor = RetrievalAuditor(db)
    try:
        result = auditor.audit_retrieval_path(
            record_id=payload.record_id,
            deletion_request_id=payload.deletion_request_id,
            synthetic_query=payload.synthetic_query,
            similarity_threshold=payload.similarity_threshold or 0.85,
        )
        _retrieval_history.insert(0, result)
        return RetrievalProbeResponse(**result)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

@router.get("/history", response_model=List[RetrievalProbeResponse])
async def get_retrieval_history(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """
    Returns history of retrieval path leakage audits.
    """
    owned_ids = {record.record_id for record in db.query(DataRecord).filter(DataRecord.user_id == current_user.id).all()}
    return [RetrievalProbeResponse(**item) for item in _retrieval_history if item["record_id"] in owned_ids]
