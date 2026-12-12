from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.verification.resurrection_simulator import ResurrectionSimulator
from app.models.user import User
from app.api.v1.auth import get_current_user
from app.models.data_record import DataRecord

router = APIRouter(prefix="/resurrection", tags=["Resurrection Detector"])

class ResurrectionSimulationRequest(BaseModel):
    record_id: str = Field(description="Target synthetic test record ID")
    simulation_type: str = Field(default="SNAPSHOT_RESTORE", description="SNAPSHOT_RESTORE, REPLICA_SYNC, or INDEX_REBUILD")
    snapshot_id: str = Field(default="snap-20261114-01", description="Historical snapshot archive point")
    enforce_tombstones: bool = Field(default=False, description="Whether to simulate an active tombstone ledger filter")

class ResurrectionSimulationResponse(BaseModel):
    simulation_id: str
    record_id: str
    simulation_type: str
    snapshot_id: str
    enforce_tombstones: bool
    resurrected: bool
    verification_status: str
    simulation_latency_ms: int
    finding_explanation: str
    timestamp: str

# In-memory history for local prototyping audit logs
_simulation_history: List[Dict[str, Any]] = []

@router.post("/simulate", response_model=ResurrectionSimulationResponse, status_code=status.HTTP_200_OK)
async def run_simulation(
    payload: ResurrectionSimulationRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Executes a controlled, non-destructive simulation of snapshot restoration or replica sync.
    """
    record = db.query(DataRecord).filter(DataRecord.record_id == payload.record_id).first()
    if not record or record.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="The record could not be found.")
    simulator = ResurrectionSimulator(db)
    try:
        result = simulator.simulate_resurrection(
            record_id=payload.record_id,
            simulation_type=payload.simulation_type,
            snapshot_id=payload.snapshot_id,
            enforce_tombstones=payload.enforce_tombstones,
        )
        _simulation_history.insert(0, result)
        return ResurrectionSimulationResponse(**result)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

@router.get("/snapshots")
async def list_snapshots(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """
    Returns available simulated point-in-time recovery (PITR) snapshot points.
    """
    simulator = ResurrectionSimulator(db)
    return simulator.get_snapshots()

@router.get("/history", response_model=List[ResurrectionSimulationResponse])
async def get_simulation_history(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """
    Returns history of resurrection simulations and tombstone audits.
    """
    owned_ids = {record.record_id for record in db.query(DataRecord).filter(DataRecord.user_id == current_user.id).all()}
    return [ResurrectionSimulationResponse(**item) for item in _simulation_history if item["record_id"] in owned_ids]
