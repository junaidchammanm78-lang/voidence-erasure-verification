import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, DateTime, JSON, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base

class EvidenceRecord(Base):
    __tablename__ = "evidence_records"

    evidence_id = Column(String(64), primary_key=True, default=lambda: f"EVD-{uuid.uuid4().hex[:8].upper()}")
    verification_run_id = Column(String(64), ForeignKey("verification_runs.run_id", ondelete="CASCADE"), unique=True, nullable=False)
    deletion_request_id = Column(String(64), nullable=False)
    record_id = Column(String(64), nullable=False)
    overall_status = Column(String(50), nullable=False)
    sha256_hash = Column(String(64), nullable=False, index=True)
    canonical_payload = Column(JSON, nullable=False)
    generated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    run = relationship("VerificationRun", back_populates="evidence")
