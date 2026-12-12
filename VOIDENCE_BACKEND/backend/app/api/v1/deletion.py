from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.constants import DeletionRequestStatus
from app.schemas.deletion_request import DeletionRequestCreate, DeletionRequestRead, DeletionRequestUpdate
from app.schemas.common import PaginatedResponse
from app.services.deletion_service import DeletionService
from app.models.user import User
from app.models.data_record import DataRecord
from app.api.v1.auth import get_current_user

router = APIRouter(prefix="/deletion", tags=["Deletion Request Monitor"])

@router.get("/", response_model=PaginatedResponse[DeletionRequestRead])
async def list_deletion_requests(
    status_filter: Optional[DeletionRequestStatus] = Query(None, alias="status", description="Filter by request lifecycle status"),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    List deletion requests and their current cross-layer verification states.
    """
    requests, total = DeletionService.list_requests(db, status=status_filter, page=page, page_size=page_size)
    requests = [item for item in requests if item.requested_by == current_user.id]
    total = len(requests)
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1

    return PaginatedResponse(
        items=[DeletionRequestRead.model_validate(r) for r in requests],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )

@router.get("/{request_id}", response_model=DeletionRequestRead)
async def get_deletion_request(request_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """
    Retrieve full lifecycle tracking details for an issued deletion request.
    """
    del_req = DeletionService.get_request(db, request_id)
    if not del_req or del_req.requested_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Deletion request '{request_id}' not found.",
        )
    return DeletionRequestRead.model_validate(del_req)

@router.post("/", response_model=DeletionRequestRead, status_code=status.HTTP_201_CREATED)
async def create_deletion_request(request_in: DeletionRequestCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """
    Issue a new deletion request for a synthetic test record in inventory.
    """
    try:
        record = db.query(DataRecord).filter(DataRecord.record_id == request_in.record_id).first()
        if not record or record.user_id != current_user.id:
            raise HTTPException(status_code=404, detail="The record could not be found.")
        created = DeletionService.create_request(db, request_in, actor_id=current_user.id)
        return DeletionRequestRead.model_validate(created)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.patch("/{request_id}/status", response_model=DeletionRequestRead)
async def update_deletion_status(
    request_id: str,
    update_in: DeletionRequestUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Update the lifecycle status of a deletion request (e.g. simulate primary app confirmation).
    """
    if not update_in.status:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A new status must be provided in the request body.",
        )
    existing = DeletionService.get_request(db, request_id)
    if not existing or existing.requested_by != current_user.id:
        raise HTTPException(status_code=404, detail="Deletion request could not be found.")

    updated = DeletionService.update_status(
        db=db,
        request_id=request_id,
        new_status=update_in.status,
        notes=update_in.notes,
        actor_id=current_user.id,
    )
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Deletion request '{request_id}' not found.",
        )
    return DeletionRequestRead.model_validate(updated)
