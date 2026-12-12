from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, Boolean, DateTime, JSON, UniqueConstraint
from sqlalchemy.orm import relationship
from app.core.database import Base

class DataRecord(Base):
    __tablename__ = "data_records"
    __table_args__ = (
        UniqueConstraint("user_id", "content_hash", name="uq_data_record_owner_content"),
    )

    record_id = Column(String(64), primary_key=True)  # e.g., 'SYN-REC-001'
    user_id = Column(String(64), nullable=False, index=True)
    category = Column(String(100), nullable=False)
    content = Column(Text, nullable=False)
    sensitivity_level = Column(String(30), nullable=False)  # PUBLIC, INTERNAL, CONFIDENTIAL, RESTRICTED
    target_layers = Column(JSON, nullable=False)  # JSON list of StorageLayer IDs
    metadata_payload = Column(JSON, default=dict)
    content_hash = Column(String(64), nullable=True, index=True)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)
    deleted_at = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    deletion_requests = relationship("DeletionRequest", back_populates="record", cascade="all, delete-orphan")
    verification_runs = relationship("VerificationRun", back_populates="record", cascade="all, delete-orphan")
