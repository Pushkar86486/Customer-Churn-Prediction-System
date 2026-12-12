"""Dashboard endpoint serving ML-scored dummy customer records and KPIs."""

from fastapi import APIRouter, Request

from app.schemas.churn import DashboardResponse

router = APIRouter(tags=["Dashboard"])


@router.get("/dashboard", response_model=DashboardResponse)
def get_dashboard(request: Request) -> DashboardResponse:
    """Returns realistic dummy customer profiles scored by the actual ML model."""
    predictor = request.app.state.predictor
    portfolio_service = request.app.state.portfolio_service
    return portfolio_service.build_dashboard(predictor)
