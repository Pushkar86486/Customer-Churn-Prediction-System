"""Application settings resolved cleanly across local dev and Render."""

from functools import lru_cache
from pathlib import Path
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]
REPO_ROOT = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    """Runtime configuration loaded from environment variables or backend/.env."""

    model_config = SettingsConfigDict(
        env_file=str(BACKEND_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    ENVIRONMENT: str = "development"
    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"
    MODEL_DIR: str | None = None
    DATA_DIR: str | None = None

    @property
    def cors_origins_list(self) -> List[str]:
        origins = [item.strip().rstrip("/") for item in self.CORS_ORIGINS.split(",") if item.strip()]
        return origins or ["http://localhost:5173"]

    @property
    def resolved_model_dir(self) -> Path:
        """Locate the directory containing the unmodified root .pkl artifacts."""
        if self.MODEL_DIR:
            candidate = Path(self.MODEL_DIR)
            if candidate.is_absolute() and (candidate / "customer_churn_model.pkl").exists():
                return candidate
            for base in (Path.cwd(), BACKEND_DIR, REPO_ROOT):
                resolved = (base / candidate).resolve()
                if (resolved / "customer_churn_model.pkl").exists():
                    return resolved
        for fallback in (REPO_ROOT, BACKEND_DIR, Path.cwd()):
            if (fallback / "customer_churn_model.pkl").exists():
                return fallback
        return REPO_ROOT

    @property
    def resolved_data_dir(self) -> Path:
        """Locate the directory for demo customer records and local JSON history."""
        if self.DATA_DIR:
            candidate = Path(self.DATA_DIR)
            if candidate.is_absolute():
                return candidate
            for base in (BACKEND_DIR, REPO_ROOT, Path.cwd()):
                resolved = (base / candidate).resolve()
                if resolved.exists():
                    return resolved
            return (BACKEND_DIR / candidate).resolve()
        return BACKEND_DIR / "data"


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
