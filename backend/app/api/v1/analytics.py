"""Analytics & EDA benchmarks endpoint."""

from fastapi import APIRouter, Request

from app.schemas.churn import AnalyticsResponse

router = APIRouter(tags=["Analytics"])


@router.get("/analytics", response_model=AnalyticsResponse)
def get_analytics(request: Request) -> AnalyticsResponse:
    """Returns verified EDA benchmarks, model comparison, and demo portfolio breakdowns."""
    predictor = request.app.state.predictor
    portfolio_service = request.app.state.portfolio_service
    return portfolio_service.build_analytics(predictor)
