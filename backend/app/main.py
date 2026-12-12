"""FastAPI application entrypoint."""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1 import analytics, dashboard, health, predict
from app.core.config import get_settings
from app.ml.predictor import ChurnPredictor
from app.services.demo_portfolio import DemoPortfolioService


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    app.state.predictor = ChurnPredictor(settings.resolved_model_dir)
    app.state.portfolio_service = DemoPortfolioService(settings.resolved_data_dir)
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="Telecom Customer Churn Prediction API",
        version="1.0.0",
        description="FastAPI ML inference backend using preserved Logistic Regression artifacts.",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["*"],
    )

    app.include_router(health.router, prefix="/api/v1")
    app.include_router(predict.router, prefix="/api/v1")
    app.include_router(dashboard.router, prefix="/api/v1")
    app.include_router(analytics.router, prefix="/api/v1")

    @app.get("/")
    def root() -> dict:
        return {
            "service": "Telecom Customer Churn Prediction API",
            "docs": "/docs",
            "health": "/api/v1/health",
        }

    return app


app = create_app()
