import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, JSON
from app.core.database import Base

class AuditEvent(Base):
    __tablename__ = "audit_events"

    event_id = Column(String(64), primary_key=True, default=lambda: f"EVT-{uuid.uuid4().hex[:8].upper()}")
    actor_id = Column(String(36), nullable=True)
    event_type = Column(String(100), nullable=False)  # RECORD_CREATED, DELETION_REQUESTED, VERIFICATION_EXECUTED, etc.
    resource_type = Column(String(50), nullable=False)  # DATA_RECORD, DELETION_REQUEST, VERIFICATION_RUN, etc.
    resource_id = Column(String(64), nullable=False)
    action_details = Column(JSON, default=dict, nullable=False)
    ip_address = Column(String(45), nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False, index=True)
