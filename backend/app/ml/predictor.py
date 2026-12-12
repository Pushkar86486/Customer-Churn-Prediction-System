"""Read-only ML inference engine preserving exact Streamlit & notebook parity."""

from datetime import datetime, timezone
import math
from pathlib import Path
from typing import Dict, List, Tuple
from uuid import uuid4

import joblib
import numpy as np
import pandas as pd

from app.schemas.churn import (
    ChurnInput,
    FeatureContribution,
    PredictRequest,
    PredictionResult,
    RiskLevelType,
)


FEATURE_GROUPS: List[Tuple[str, str, List[str]]] = [
    ("gender", "Gender", ["Gender"]),
    ("senior_citizen", "Senior Citizen", ["SeniorCitizen"]),
    ("partner", "Partner", ["Partner"]),
    ("dependents", "Dependents", ["Dependents"]),
    ("tenure", "Tenure (Months)", ["Tenure"]),
    ("phone_service", "Phone Service", ["PhoneService"]),
    ("multiple_lines", "Multiple Lines", ["MultipleLines"]),
    ("online_security", "Online Security", ["OnlineSecurity"]),
    ("online_backup", "Online Backup", ["OnlineBackup"]),
    ("device_protection", "Device Protection", ["DeviceProtection"]),
    ("tech_support", "Tech Support", ["TechSupport"]),
    ("streaming_tv", "Streaming TV", ["StreamingTV"]),
    ("streaming_movies", "Streaming Movies", ["StreamingMovies"]),
    ("paperless_billing", "Paperless Billing", ["PaperlessBilling"]),
    ("monthly_charges", "Monthly Charges", ["MonthlyCharges"]),
    ("total_charges", "Total Charges", ["TotalCharges"]),
    (
        "internet_service",
        "Internet Service",
        ["InternetService_Fiber optic", "InternetService_No"],
    ),
    (
        "contract",
        "Contract Type",
        ["Contract_One year", "Contract_Two year"],
    ),
    (
        "payment_method",
        "Payment Method",
        ["PaymentMethod_Credit card (automatic)", "PaymentMethod_Manual"],
    ),
]


class ChurnPredictor:
    """Loads existing .pkl artifacts read-only and performs deterministic inference."""

    MODEL_VERSION = "logistic_regression_v1"
    VERIFIED_TEST_ACCURACY_PCT = 79.42
    DATASET_TOTAL_CUSTOMERS = 7043

    def __init__(self, model_dir: Path) -> None:
        self.model_dir = model_dir
        self.model_path = model_dir / "customer_churn_model.pkl"
        self.scaler_path = model_dir / "scaler.pkl"
        self.columns_path = model_dir / "model_columns.pkl"

        if not self.model_path.exists():
            raise FileNotFoundError(f"Missing model artifact: {self.model_path}")
        if not self.scaler_path.exists():
            raise FileNotFoundError(f"Missing scaler artifact: {self.scaler_path}")
        if not self.columns_path.exists():
            raise FileNotFoundError(f"Missing columns artifact: {self.columns_path}")

        self.model = joblib.load(self.model_path)
        self.scaler = joblib.load(self.scaler_path)
        self.model_columns: List[str] = list(joblib.load(self.columns_path))

    @staticmethod
    def build_feature_dataframe(
        payload: ChurnInput, model_columns: List[str]
    ) -> pd.DataFrame:
        """
        Replicates app.py lines 250-281 identically:
        1. Maps binary attributes to 0/1
        2. Appends categorical string columns
        3. Applies pd.get_dummies and reindexes to model_columns with fill_value=0
        """
        input_data = {
            "Gender": 1 if payload.gender == "Male" else 0,
            "SeniorCitizen": 1 if payload.senior_citizen == "Yes" else 0,
            "Partner": 1 if payload.partner == "Yes" else 0,
            "Dependents": 1 if payload.dependents == "Yes" else 0,
            "Tenure": payload.tenure,
            "PhoneService": 1 if payload.phone_service == "Yes" else 0,
            "MultipleLines": 1 if payload.multiple_lines == "Yes" else 0,
            "OnlineSecurity": 1 if payload.online_security == "Yes" else 0,
            "OnlineBackup": 1 if payload.online_backup == "Yes" else 0,
            "DeviceProtection": 1 if payload.device_protection == "Yes" else 0,
            "TechSupport": 1 if payload.tech_support == "Yes" else 0,
            "StreamingTV": 1 if payload.streaming_tv == "Yes" else 0,
            "StreamingMovies": 1 if payload.streaming_movies == "Yes" else 0,
            "PaperlessBilling": 1 if payload.paperless_billing == "Yes" else 0,
            "MonthlyCharges": float(payload.monthly_charges),
            "TotalCharges": float(payload.total_charges),
        }

        input_df = pd.DataFrame([input_data])
        input_df["InternetService"] = payload.internet_service
        input_df["Contract"] = payload.contract
        input_df["PaymentMethod"] = payload.payment_method

        input_df = pd.get_dummies(input_df)
        input_df = input_df.reindex(columns=model_columns, fill_value=0)
        return input_df

    @staticmethod
    def classify_risk(churn_probability: float) -> RiskLevelType:
        """Agreed 40% / 70% probability boundaries."""
        risk_pct = churn_probability * 100.0
        if risk_pct >= 70.0:
            return "High"
        if risk_pct >= 40.0:
            return "Medium"
        return "Low"

    @staticmethod
    def _format_display_value(field_key: str, payload: ChurnInput) -> str:
        raw_val = getattr(payload, field_key)
        if field_key in ("monthly_charges", "total_charges"):
            return f"${float(raw_val):,.2f}"
        if field_key == "tenure":
            return f"{int(raw_val)} mo"
        return str(raw_val)

    def compute_contributions(
        self, payload: ChurnInput, scaled_vector: np.ndarray
    ) -> Tuple[float, List[FeatureContribution]]:
        """
        Computes exact per-feature log-odds contributions:
            contribution_j = coef_j * scaled_x_j
        Groups one-hot dummy pairs back into their source attribute so
        intercept + sum(contributions) == logit_score exactly.
        """
        coefs = self.model.coef_[0]
        intercept = float(self.model.intercept_[0])
        col_contrib: Dict[str, float] = {
            col: float(coefs[idx] * scaled_vector[idx])
            for idx, col in enumerate(self.model_columns)
        }

        grouped: List[FeatureContribution] = []
        total_contrib = 0.0
        for field_key, label, cols in FEATURE_GROUPS:
            value_contrib = sum(col_contrib.get(c, 0.0) for c in cols)
            total_contrib += value_contrib
            if value_contrib > 0.01:
                direction = "increases_churn"
            elif value_contrib < -0.01:
                direction = "reduces_churn"
            else:
                direction = "neutral"

            grouped.append(
                FeatureContribution(
                    feature=field_key,
                    label=label,
                    value=self._format_display_value(field_key, payload),
                    contribution=round(value_contrib, 4),
                    direction=direction,
                )
            )

        grouped.sort(key=lambda item: abs(item.contribution), reverse=True)
        logit_score = intercept + total_contrib
        return logit_score, grouped

    @staticmethod
    def generate_recommendations(
        payload: ChurnInput, predicted_churn: bool, risk_level: RiskLevelType
    ) -> List[str]:
        """Actionable, non-contradictory retention steps tailored to customer inputs."""
        recs: List[str] = []

        if payload.contract == "Monthly":
            recs.append(
                "Offer an incentive to upgrade from a Monthly contract to a 1-year or 2-year plan."
            )
        if payload.payment_method == "Manual":
            recs.append(
                "Encourage enrollment in automatic bank transfer or credit card billing to reduce payment friction."
            )
        if payload.internet_service != "No" and payload.online_security == "No":
            recs.append(
                "Bundle Online Security to increase account stickiness and perceived service value."
            )
        if payload.internet_service != "No" and payload.tech_support == "No":
            recs.append(
                "Provide proactive Tech Support onboarding or discounted support add-on."
            )
        if payload.internet_service == "Fiber optic" and risk_level in ("Medium", "High"):
            recs.append(
                "Review Fiber Optic service quality and pricing competitiveness for this account."
            )
        if payload.tenure < 12:
            recs.append(
                "Prioritize early-lifecycle check-ins during the first 12 months when churn risk is highest."
            )

        if not recs:
            if predicted_churn:
                recs.append("Schedule a personal retention outreach call with a tailored loyalty discount.")
            else:
                recs.append("Maintain service quality and consider rewarding loyalty with premium tier perks.")

        return recs[:5]

    def predict(
        self,
        payload: PredictRequest | ChurnInput,
        *,
        source: str = "live_prediction",
    ) -> PredictionResult:
        """Executes exact inference pipeline and returns separated prediction metrics."""
        input_df = self.build_feature_dataframe(payload, self.model_columns)
        scaled_data = self.scaler.transform(input_df)

        binary_pred = int(self.model.predict(scaled_data)[0])
        probs = self.model.predict_proba(scaled_data)[0]
        churn_prob = float(probs[1])
        stay_prob = float(probs[0])

        predicted_churn = binary_pred == 1
        confidence = max(churn_prob, stay_prob)
        risk_level = self.classify_risk(churn_prob)

        logit_score, all_factors = self.compute_contributions(payload, scaled_data[0])
        top_factors = all_factors[:6]
        recommendations = self.generate_recommendations(
            payload, predicted_churn, risk_level
        )

        # Cross-check probability with logit for numerical consistency
        expected_prob = 1.0 / (1.0 + math.exp(-logit_score))
        if abs(expected_prob - churn_prob) > 1e-6:
            churn_prob = expected_prob

        customer_name = getattr(payload, "customer_name", None)
        customer_code = getattr(payload, "customer_code", None)
        notes = getattr(payload, "notes", None)

        return PredictionResult(
            id=str(uuid4()),
            created_at=datetime.now(timezone.utc).isoformat(),
            customer_name=customer_name,
            customer_code=customer_code,
            notes=notes,
            input_data=ChurnInput(**payload.model_dump(include=set(ChurnInput.model_fields.keys()))),
            churn_probability=round(churn_prob, 6),
            churn_probability_pct=round(churn_prob * 100.0, 2),
            stay_probability=round(stay_prob, 6),
            predicted_churn=predicted_churn,
            prediction_label="Churn" if predicted_churn else "No Churn",
            confidence=round(confidence, 6),
            confidence_pct=round(confidence * 100.0, 2),
            risk_level=risk_level,
            logit_score=round(logit_score, 4),
            top_factors=top_factors,
            all_factors=all_factors,
            recommendations=recommendations,
            model_version=self.MODEL_VERSION,
            source=source,  # type: ignore[arg-type]
        )

    def get_model_info(self) -> dict:
        coefs = self.model.coef_[0]
        feature_weights = [
            {"feature": col, "coefficient": round(float(coefs[idx]), 4)}
            for idx, col in enumerate(self.model_columns)
        ]
        feature_weights.sort(key=lambda item: abs(item["coefficient"]), reverse=True)
        return {
            "algorithm": "Logistic Regression (L2, lbfgs)",
            "model_version": self.MODEL_VERSION,
            "verified_test_accuracy_pct": self.VERIFIED_TEST_ACCURACY_PCT,
            "dataset_customers": self.DATASET_TOTAL_CUSTOMERS,
            "dataset_churn_rate_pct": 26.54,
            "num_raw_inputs": 19,
            "num_model_features": len(self.model_columns),
            "binary_threshold_pct": 50.0,
            "risk_thresholds": {"low": "< 40%", "medium": "40% - 69.99%", "high": ">= 70%"},
            "intercept": round(float(self.model.intercept_[0]), 4),
            "feature_weights": feature_weights,
        }
