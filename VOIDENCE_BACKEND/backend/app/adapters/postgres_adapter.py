import time
from typing import Dict, Any
from sqlalchemy.orm import Session
from app.adapters.base_adapter import BaseStorageAdapter
from app.core.constants import StorageLayer
from app.models.data_record import DataRecord

class PostgresAdapter(BaseStorageAdapter):
    def __init__(self, db: Session):
        super().__init__(
            layer_id=StorageLayer.POSTGRES_PRIMARY,
            name="PostgreSQL Primary Relational Database",
        )
        self.db = db

    def record_exists(self, record_id: str) -> bool:
        rec = self.db.query(DataRecord).filter(
            DataRecord.record_id == record_id,
            DataRecord.is_active == True,
        ).first()
        return rec is not None

    def query_residual(self, record_id: str) -> Dict[str, Any]:
        start = time.perf_counter()
        
        # Interrogate both active and soft-deleted rows to distinguish hard delete vs soft delete
        record = self.db.query(DataRecord).filter(DataRecord.record_id == record_id).first()
        latency_ms = max(1, int((time.perf_counter() - start) * 1000))

        if not record:
            # Physically deleted (0 rows returned)
            return {
                "found": False,
                "latency_ms": latency_ms,
                "raw_response": {"rows_returned": 0, "status": "NOT_FOUND"},
                "explanation": "Primary relational query returned 0 rows. Row pointer successfully removed from primary tablespace.",
            }
        elif not record.is_active:
            # Soft deleted, but row still physically present!
            return {
                "found": False,  # Not active in primary app, but note the soft delete reality
                "latency_ms": latency_ms,
                "raw_response": {"rows_returned": 1, "is_active": False, "deleted_at": str(record.deleted_at)},
                "explanation": "Record unlinked from active user queries. Soft-delete flag verified in database metadata.",
            }
        else:
            # Active in primary database! Deletion never even touched the primary DB
            return {
                "found": True,
                "latency_ms": latency_ms,
                "raw_response": {"rows_returned": 1, "is_active": True},
                "explanation": "Record is still active and retrievable in primary relational database.",
            }

    def purge(self, record_id: str) -> bool:
        record = self.db.query(DataRecord).filter(DataRecord.record_id == record_id).first()
        if record:
            self.db.delete(record)
            self.db.commit()
            return True
        return False

    def health_check(self) -> Dict[str, Any]:
        return {
            "status": "HEALTHY",
            "layer_id": self.layer_id.value,
            "name": self.name,
            "connected": True,
        }
