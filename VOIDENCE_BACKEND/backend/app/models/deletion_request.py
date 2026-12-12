import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from app.core.database import Base

class DeletionRequest(Base):
    __tablename__ = "deletion_requests"
    __table_args__ = (
        UniqueConstraint("record_id", "requested_by", "idempotency_key", name="uq_deletion_owner_idempotency"),
    )

    request_id = Column(String(64), primary_key=True, default=lambda: f"DEL-REQ-{uuid.uuid4().hex[:8].upper()}")
    record_id = Column(String(64), ForeignKey("data_records.record_id", ondelete="CASCADE"), nullable=False, index=True)
    requested_by = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    requested_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)
    status = Column(String(50), default="REQUESTED", nullable=False)
    app_confirmed_at = Column(DateTime(timezone=True), nullable=True)
    notes = Column(Text, nullable=True)
    idempotency_key = Column(String(128), nullable=True)

    # Relationships
    record = relationship("DataRecord", back_populates="deletion_requests")
    requested_by_user = relationship("User", back_populates="deletion_requests")
    verification_runs = relationship("VerificationRun", back_populates="deletion_request", cascade="all, delete-orphan")
