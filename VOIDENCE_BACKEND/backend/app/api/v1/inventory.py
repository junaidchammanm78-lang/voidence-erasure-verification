import os
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.constants import SensitivityLevel, StorageLayer
from app.schemas.data_record import DataRecordCreate, DataRecordRead, DataRecordFilter
from app.schemas.common import PaginatedResponse, StatusMessage
from app.services.inventory_service import InventoryService
from app.models.data_record import DataRecord
from app.models.user import User
from app.api.v1.auth import get_current_user
from app.core.security import normalize_email
import hashlib

router = APIRouter(prefix="/inventory", tags=["Synthetic Data Inventory"])

@router.get("/", response_model=PaginatedResponse[DataRecordRead])
async def list_inventory(
    category: Optional[str] = Query(None, description="Filter by record category"),
    sensitivity: Optional[SensitivityLevel] = Query(None, description="Filter by sensitivity tier"),
    search: Optional[str] = Query(None, description="Keyword search in ID, user, content, or category"),
    is_active: Optional[bool] = Query(None, description="Filter active vs deleted"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(50, ge=1, le=100, description="Items per page"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Search and filter registered synthetic test data records.
    """
    filters = DataRecordFilter(
        category=category,
        sensitivity_level=sensitivity,
        search=search,
        is_active=is_active,
    )
    records, total = InventoryService.list_records(db, filters, page=page, page_size=page_size)
    records = [record for record in records if record.user_id == current_user.id]
    total = len(records)
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1

    return PaginatedResponse(
        items=[DataRecordRead.model_validate(r) for r in records],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )

@router.get("/{record_id}", response_model=DataRecordRead)
async def get_record(record_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """
    Retrieve full details and metadata for a specific synthetic record.
    """
    record = InventoryService.get_record(db, record_id)
    if not record or record.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Record '{record_id}' not found in data inventory.",
        )
    return DataRecordRead.model_validate(record)

@router.post("/", response_model=DataRecordRead, status_code=status.HTTP_201_CREATED)
async def register_record(record_in: DataRecordCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """
    Register a new synthetic test record with cross-layer placement targets.
    """
    existing = InventoryService.get_record(db, record_in.record_id)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Record with ID '{record_in.record_id}' already exists in inventory.",
        )
    
    record_in.user_id = current_user.id
    created = InventoryService.create_record(db, record_in)
    return DataRecordRead.model_validate(created)

