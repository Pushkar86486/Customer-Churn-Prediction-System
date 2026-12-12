"""Real-time ML churn prediction endpoint."""

from fastapi import APIRouter, Request

from app.schemas.churn import PredictRequest, PredictionResult

router = APIRouter(tags=["Predictions"])


@router.post("/predict", response_model=PredictionResult)
def predict_churn(payload: PredictRequest, request: Request) -> PredictionResult:
    """Runs the trained Logistic Regression pipeline on validated customer inputs."""
    predictor = request.app.state.predictor
    return predictor.predict(payload, source="live_prediction")
