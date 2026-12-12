from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.services.analytics_service import AnalyticsService
from app.models.user import User
from app.api.v1.auth import get_current_user

router = APIRouter(prefix="/analytics", tags=["Analytics & Verification Reports"])

@router.get("/metrics")
async def get_metrics(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """
    Returns empirical verification metrics and research benchmark targets.
    """
    return AnalyticsService.get_audit_metrics(db)

@router.get("/export/csv")
async def export_csv(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """
    Exports verification metrics as downloadable CSV.
    """
    csv_content = AnalyticsService.export_csv_metrics(db)
    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=voidence_verification_metrics.csv"},
    )
