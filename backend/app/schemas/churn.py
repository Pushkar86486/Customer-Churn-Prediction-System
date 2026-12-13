"""Pydantic v2 request and response schemas for churn prediction, dashboard, and analytics."""

from typing import List, Literal, Optional
from pydantic import BaseModel, Field, field_validator


YesNo = Literal["No", "Yes"]
GenderType = Literal["Male", "Female"]
InternetServiceType = Literal["DSL", "Fiber optic", "No"]
ContractType = Literal["Monthly", "One year", "Two year"]
PaymentMethodType = Literal[
    "Manual",
    "Bank transfer (automatic)",
    "Credit card (automatic)",
]
RiskLevelType = Literal["Low", "Medium", "High"]


class ChurnInput(BaseModel):
    """Exact 19 raw input features matching the trained model and legacy Streamlit app."""

    gender: GenderType
    senior_citizen: YesNo
    partner: YesNo
    dependents: YesNo
    tenure: int = Field(ge=0, le=120)
    phone_service: YesNo
    multiple_lines: YesNo
    internet_service: InternetServiceType
    online_security: YesNo
    online_backup: YesNo
    device_protection: YesNo
    tech_support: YesNo
    streaming_tv: YesNo
    streaming_movies: YesNo
    contract: ContractType
    paperless_billing: YesNo
    payment_method: PaymentMethodType
    monthly_charges: float = Field(ge=0.0, le=10000.0)
    total_charges: float = Field(ge=0.0, le=1000000.0)

    @field_validator("multiple_lines", mode="before")
    @classmethod
    def normalize_no_phone_service(cls, value: object) -> object:
        # The cleaned dataset collapses "No phone service" into "No".
        if isinstance(value, str) and value.strip().lower() == "no phone service":
            return "No"
        return value

    @field_validator(
        "online_security",
        "online_backup",
        "device_protection",
        "tech_support",
        "streaming_tv",
        "streaming_movies",
        mode="before",
    )
    @classmethod
    def normalize_no_internet_service(cls, value: object) -> object:
        # The cleaned dataset collapses "No internet service" into "No".
        if isinstance(value, str) and value.strip().lower() == "no internet service":
            return "No"
        return value


class PredictRequest(ChurnInput):
    """Stateless prediction API payload with optional customer display metadata."""

    customer_name: Optional[str] = Field(default=None, max_length=120)
    customer_code: Optional[str] = Field(default=None, max_length=64)
    notes: Optional[str] = Field(default=None, max_length=500)


class FeatureContribution(BaseModel):
    """Exact log-odds contribution of a feature to the Logistic Regression prediction."""

    feature: str
    label: str
    value: str
    contribution: float
    direction: Literal["increases_churn", "reduces_churn", "neutral"]


class PredictionResult(BaseModel):
    """Separated probability, binary classification, confidence, risk tier, and explainability."""

    id: str
    created_at: str
    customer_name: Optional[str] = None
    customer_code: Optional[str] = None
    notes: Optional[str] = None
    input_data: ChurnInput
    churn_probability: float
    churn_probability_pct: float
    stay_probability: float
    predicted_churn: bool
    prediction_label: Literal["Churn", "No Churn"]
    confidence: float
    confidence_pct: float
    risk_level: RiskLevelType
    logit_score: float
    top_factors: List[FeatureContribution]
    all_factors: List[FeatureContribution]
    recommendations: List[str]
    model_version: str = "logistic_regression_v1"
    source: Literal["live_prediction", "demo_seed"] = "live_prediction"


class DashboardCustomerRecord(BaseModel):
    """Realistic synthetic customer record scored live by the trained Logistic Regression model."""

    id: str
    customer_code: str
    customer_name: str
    segment: str
    input_data: ChurnInput
    churn_probability: float
    stay_probability: float
    churn_probability_pct: float
    predicted_churn: bool
    prediction_label: Literal["Churn", "No Churn"]
    confidence_pct: float
    risk_level: RiskLevelType
    data_source: Literal["dummy_portfolio_scored_by_ml"] = "dummy_portfolio_scored_by_ml"


class BreakdownItem(BaseModel):
    label: str
    total: int
    share_pct: float = 0.0
    churn_count: int
    churn_rate_pct: float
    avg_probability_pct: float


class DashboardSummary(BaseModel):
    total_portfolio_customers: int
    portfolio_predicted_churn: int
    portfolio_churn_rate_pct: float
    portfolio_avg_probability_pct: float
    high_risk_count: int
    medium_risk_count: int
    low_risk_count: int


class DashboardResponse(BaseModel):
    summary: DashboardSummary
    model_info: dict
    contract_breakdown: List[BreakdownItem]
    tenure_breakdown: List[BreakdownItem]
    dummy_customers: List[DashboardCustomerRecord]


class AnalyticsResponse(BaseModel):
    eda_baseline: dict
    portfolio_breakdown: dict
    model_comparison: List[dict]
