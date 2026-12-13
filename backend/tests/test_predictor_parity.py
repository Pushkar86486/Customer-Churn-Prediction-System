"""Parity and API integration tests verifying exact alignment with app.py and .pkl artifacts."""

import json
import math
from pathlib import Path
import sys

from fastapi.testclient import TestClient
import joblib
import pandas as pd
import pytest

BACKEND_DIR = Path(__file__).resolve().parents[1]
REPO_ROOT = Path(__file__).resolve().parents[2]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.main import create_app  # noqa: E402
from app.ml.predictor import ChurnPredictor  # noqa: E402
from app.schemas.churn import ChurnInput, PredictRequest  # noqa: E402
from app.services.demo_portfolio import DemoPortfolioService  # noqa: E402


def reference_streamlit_predict(raw: dict) -> tuple[int, float]:
    """Direct copy of app.py lines 250-288 for parity verification."""
    model = joblib.load(REPO_ROOT / "customer_churn_model.pkl")
    scaler = joblib.load(REPO_ROOT / "scaler.pkl")
    model_columns = joblib.load(REPO_ROOT / "model_columns.pkl")

    input_data = {
        "Gender": 1 if raw["gender"] == "Male" else 0,
        "SeniorCitizen": 1 if raw["senior_citizen"] == "Yes" else 0,
        "Partner": 1 if raw["partner"] == "Yes" else 0,
        "Dependents": 1 if raw["dependents"] == "Yes" else 0,
        "Tenure": raw["tenure"],
        "PhoneService": 1 if raw["phone_service"] == "Yes" else 0,
        "MultipleLines": 1 if raw["multiple_lines"] == "Yes" else 0,
        "OnlineSecurity": 1 if raw["online_security"] == "Yes" else 0,
        "OnlineBackup": 1 if raw["online_backup"] == "Yes" else 0,
        "DeviceProtection": 1 if raw["device_protection"] == "Yes" else 0,
        "TechSupport": 1 if raw["tech_support"] == "Yes" else 0,
        "StreamingTV": 1 if raw["streaming_tv"] == "Yes" else 0,
        "StreamingMovies": 1 if raw["streaming_movies"] == "Yes" else 0,
        "PaperlessBilling": 1 if raw["paperless_billing"] == "Yes" else 0,
        "MonthlyCharges": raw["monthly_charges"],
        "TotalCharges": raw["total_charges"],
    }

    input_df = pd.DataFrame([input_data])
    input_df["InternetService"] = raw["internet_service"]
    input_df["Contract"] = raw["contract"]
    input_df["PaymentMethod"] = raw["payment_method"]

    input_df = pd.get_dummies(input_df)
    input_df = input_df.reindex(columns=model_columns, fill_value=0)

    scaled_data = scaler.transform(input_df)
    prediction = int(model.predict(scaled_data)[0])
    probability = float(model.predict_proba(scaled_data)[0][1])
    return prediction, probability


TEST_PROFILES = [
    # 1. Exact default form from screenshots (18.62%)
    {
        "gender": "Male",
        "senior_citizen": "No",
        "partner": "No",
        "dependents": "No",
        "tenure": 12,
        "phone_service": "No",
        "multiple_lines": "No",
        "internet_service": "DSL",
        "online_security": "No",
        "online_backup": "No",
        "device_protection": "No",
        "tech_support": "No",
        "streaming_tv": "No",
        "streaming_movies": "No",
        "contract": "Monthly",
        "paperless_billing": "No",
        "payment_method": "Manual",
        "monthly_charges": 70.0,
        "total_charges": 1000.0,
    },
    # 2. High-risk month-1 fiber manual customer
    {
        "gender": "Female",
        "senior_citizen": "Yes",
        "partner": "No",
        "dependents": "No",
        "tenure": 1,
        "phone_service": "Yes",
        "multiple_lines": "Yes",
        "internet_service": "Fiber optic",
        "online_security": "No",
        "online_backup": "No",
        "device_protection": "No",
        "tech_support": "No",
        "streaming_tv": "Yes",
        "streaming_movies": "Yes",
        "contract": "Monthly",
        "paperless_billing": "Yes",
        "payment_method": "Manual",
        "monthly_charges": 105.0,
        "total_charges": 105.0,
    },
    # 3. Loyal two-year auto-pay DSL bundle
    {
        "gender": "Female",
        "senior_citizen": "No",
        "partner": "Yes",
        "dependents": "Yes",
        "tenure": 68,
        "phone_service": "Yes",
        "multiple_lines": "Yes",
        "internet_service": "DSL",
        "online_security": "Yes",
        "online_backup": "Yes",
        "device_protection": "Yes",
        "tech_support": "Yes",
        "streaming_tv": "No",
        "streaming_movies": "No",
        "contract": "Two year",
        "paperless_billing": "No",
        "payment_method": "Bank transfer (automatic)",
        "monthly_charges": 65.5,
        "total_charges": 4454.0,
    },
    # 4. No internet service + One year + Credit card automatic
    {
        "gender": "Male",
        "senior_citizen": "No",
        "partner": "Yes",
        "dependents": "No",
        "tenure": 24,
        "phone_service": "Yes",
        "multiple_lines": "No",
        "internet_service": "No",
        "online_security": "No",
        "online_backup": "No",
        "device_protection": "No",
        "tech_support": "No",
        "streaming_tv": "No",
        "streaming_movies": "No",
        "contract": "One year",
        "paperless_billing": "No",
        "payment_method": "Credit card (automatic)",
        "monthly_charges": 20.15,
        "total_charges": 483.6,
    },
    # 5. Tenure 0 edge case
    {
        "gender": "Male",
        "senior_citizen": "No",
        "partner": "No",
        "dependents": "No",
        "tenure": 0,
        "phone_service": "Yes",
        "multiple_lines": "No",
        "internet_service": "DSL",
        "online_security": "Yes",
        "online_backup": "No",
        "device_protection": "No",
        "tech_support": "Yes",
        "streaming_tv": "No",
        "streaming_movies": "No",
        "contract": "Two year",
        "paperless_billing": "No",
        "payment_method": "Bank transfer (automatic)",
        "monthly_charges": 55.0,
        "total_charges": 0.0,
    },
    # 6. Fiber optic + Two year + Credit card automatic
    {
        "gender": "Female",
        "senior_citizen": "Yes",
        "partner": "Yes",
        "dependents": "Yes",
        "tenure": 50,
        "phone_service": "Yes",
        "multiple_lines": "Yes",
        "internet_service": "Fiber optic",
        "online_security": "Yes",
        "online_backup": "Yes",
        "device_protection": "Yes",
        "tech_support": "Yes",
        "streaming_tv": "Yes",
        "streaming_movies": "Yes",
        "contract": "Two year",
        "paperless_billing": "Yes",
        "payment_method": "Credit card (automatic)",
        "monthly_charges": 114.2,
        "total_charges": 5710.0,
    },
]


@pytest.fixture(scope="module")
def predictor() -> ChurnPredictor:
    return ChurnPredictor(REPO_ROOT)


def test_default_screenshot_profile_matches_18_62_percent(predictor: ChurnPredictor) -> None:
    result = predictor.predict(ChurnInput(**TEST_PROFILES[0]))
    assert result.churn_probability_pct == 18.62
    assert result.predicted_churn is False
    assert result.prediction_label == "No Churn"
    assert result.risk_level == "Low"
    assert result.confidence_pct == 81.38
    assert result.model_version == "logistic_regression_v1"


@pytest.mark.parametrize("profile", TEST_PROFILES)
def test_exact_streamlit_parity_across_profiles(
    predictor: ChurnPredictor, profile: dict
) -> None:
    expected_pred, expected_prob = reference_streamlit_predict(profile)
    result = predictor.predict(ChurnInput(**profile))

    assert result.predicted_churn == (expected_pred == 1)
    assert math.isclose(result.churn_probability, round(expected_prob, 6), abs_tol=1e-6)
    assert math.isclose(
        result.churn_probability_pct, round(expected_prob * 100.0, 2), abs_tol=1e-2
    )


def test_no_phone_and_no_internet_normalization(predictor: ChurnPredictor) -> None:
    base = dict(TEST_PROFILES[3])
    canonical = ChurnInput(**base)

    aliased_payload = dict(base)
    aliased_payload["phone_service"] = "No"
    aliased_payload["multiple_lines"] = "No phone service"
    aliased_payload["online_security"] = "No internet service"
    aliased_payload["online_backup"] = "No internet service"
    aliased_payload["device_protection"] = "No internet service"
    aliased_payload["tech_support"] = "No internet service"
    aliased_payload["streaming_tv"] = "No internet service"
    aliased_payload["streaming_movies"] = "No internet service"

    normalized = ChurnInput(**aliased_payload)
    assert normalized.multiple_lines == "No"
    assert normalized.online_security == "No"

    base_with_no_phone = dict(base)
    base_with_no_phone["phone_service"] = "No"
    res_expected = predictor.predict(ChurnInput(**base_with_no_phone))
    res_normalized = predictor.predict(normalized)
    assert res_expected.churn_probability == res_normalized.churn_probability
    assert canonical.online_security == "No"


def test_risk_thresholds_and_logit_sum(predictor: ChurnPredictor) -> None:
    assert ChurnPredictor.classify_risk(0.0) == "Low"
    assert ChurnPredictor.classify_risk(0.3999) == "Low"
    assert ChurnPredictor.classify_risk(0.40) == "Medium"
    assert ChurnPredictor.classify_risk(0.6999) == "Medium"
    assert ChurnPredictor.classify_risk(0.70) == "High"

    result = predictor.predict(PredictRequest(**TEST_PROFILES[1]))
    intercept = float(predictor.model.intercept_[0])
    reconstructed_logit = intercept + sum(f.contribution for f in result.all_factors)
    assert math.isclose(reconstructed_logit, result.logit_score, abs_tol=1e-2)


def test_synthetic_150_dataset_validity_and_scoring(predictor: ChurnPredictor) -> None:
    dataset_path = BACKEND_DIR / "data" / "dummy_customers.json"
    backup_path = BACKEND_DIR / "data" / "dummy_customers_12_backup.json"
    assert backup_path.exists()
    assert len(json.loads(backup_path.read_text(encoding="utf-8"))) == 12

    raw_items = json.loads(dataset_path.read_text(encoding="utf-8"))
    assert len(raw_items) == 150
    assert len({item["id"] for item in raw_items}) == 150
    assert len({item["customer_code"] for item in raw_items}) == 150

    service = DemoPortfolioService(BACKEND_DIR / "data")
    scored = service.get_scored_dummy_customers(predictor)
    assert len(scored) == 150

    for rec in scored:
        assert 0.0 <= rec.churn_probability <= 1.0
        assert 0.0 <= rec.stay_probability <= 1.0
        assert math.isclose(
            rec.churn_probability + rec.stay_probability, 1.0, abs_tol=1e-5
        )
        assert rec.predicted_churn == (rec.churn_probability >= 0.5)
        assert rec.prediction_label == ("Churn" if rec.predicted_churn else "No Churn")
        assert rec.risk_level == ChurnPredictor.classify_risk(rec.churn_probability)
        if rec.input_data.phone_service == "No":
            assert rec.input_data.multiple_lines == "No"
        if rec.input_data.internet_service == "No":
            assert rec.input_data.online_security == "No"
            assert rec.input_data.tech_support == "No"

    # Mutating a returned record must not corrupt the cached portfolio
    original_name = scored[0].customer_name
    scored[0].customer_name = "MUTATED"
    fresh = service.get_scored_dummy_customers(predictor)
    assert fresh[0].customer_name == original_name


def test_cache_invalidation_on_file_change(
    tmp_path: Path, predictor: ChurnPredictor
) -> None:
    src = (BACKEND_DIR / "data" / "dummy_customers_12_backup.json").read_text(
        encoding="utf-8"
    )
    temp_json = tmp_path / "dummy_customers.json"
    temp_json.write_text(src, encoding="utf-8")

    service = DemoPortfolioService(tmp_path)
    first = service.get_scored_dummy_customers(predictor)
    assert len(first) == 12

    items = json.loads(src)
    temp_json.write_text(json.dumps(items[:5]), encoding="utf-8")
    second = service.get_scored_dummy_customers(predictor)
    assert len(second) == 5


def test_api_endpoints_integration() -> None:
    app = create_app()
    with TestClient(app) as client:
        health = client.get("/api/v1/health")
        assert health.status_code == 200
        assert health.json()["model_loaded"] is True
        assert health.json()["model_version"] == "logistic_regression_v1"
        assert health.json()["num_features"] == 22

        model_info = client.get("/api/v1/model-info")
        assert model_info.status_code == 200
        assert model_info.json()["verified_test_accuracy_pct"] == 79.42

        pred = client.post("/api/v1/predict", json=TEST_PROFILES[0])
        assert pred.status_code == 200
        body = pred.json()
        assert body["churn_probability_pct"] == 18.62
        assert body["predicted_churn"] is False
        assert body["risk_level"] == "Low"
        assert body["model_version"] == "logistic_regression_v1"

        invalid = dict(TEST_PROFILES[0])
        invalid["contract"] = "Month-to-month"
        bad = client.post("/api/v1/predict", json=invalid)
        assert bad.status_code == 422

        dash = client.get("/api/v1/dashboard")
        assert dash.status_code == 200
        dash_json = dash.json()
        assert len(dash_json["dummy_customers"]) == 150
        assert dash_json["summary"]["total_portfolio_customers"] == 150
        assert (
            dash_json["summary"]["low_risk_count"]
            + dash_json["summary"]["medium_risk_count"]
            + dash_json["summary"]["high_risk_count"]
            == 150
        )
        assert sum(item["total"] for item in dash_json["contract_breakdown"]) == 150
        assert sum(item["total"] for item in dash_json["tenure_breakdown"]) == 150

        analytics = client.get("/api/v1/analytics")
        assert analytics.status_code == 200
        ana_json = analytics.json()
        assert ana_json["eda_baseline"]["total_customers"] == 7043
        assert ana_json["eda_baseline"]["overall_churn_rate_pct"] == 26.54
        assert ana_json["model_comparison"][0]["accuracy_pct"] == 79.42
        pb = ana_json["portfolio_breakdown"]
        assert pb["total_customers"] == 150
        assert sum(item["total"] for item in pb["by_risk_level"]) == 150
        assert sum(item["total"] for item in pb["by_contract"]) == 150
        assert sum(item["total"] for item in pb["by_tenure_group"]) == 150
        assert sum(item["total"] for item in pb["by_internet_service"]) == 150
        assert sum(item["total"] for item in pb["by_payment_method"]) == 150
        assert len(pb["charges_vs_probability"]) == 150
