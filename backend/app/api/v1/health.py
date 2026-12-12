"""Health and model metadata endpoints."""

from fastapi import APIRouter, Request

from app.core.config import get_settings

router = APIRouter(tags=["System"])


@router.get("/health")
def health_check(request: Request) -> dict:
    settings = get_settings()
    predictor = getattr(request.app.state, "predictor", None)
    return {
        "status": "ok" if predictor is not None else "degraded",
        "environment": settings.ENVIRONMENT,
        "model_loaded": predictor is not None,
        "model_version": predictor.MODEL_VERSION if predictor else None,
        "num_features": len(predictor.model_columns) if predictor else 0,
    }


@router.get("/model-info")
def get_model_info(request: Request) -> dict:
    predictor = request.app.state.predictor
    return predictor.get_model_info()
