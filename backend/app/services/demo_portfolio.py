"""Demo portfolio & verified EDA analytics service (stateless; history lives in browser localStorage)."""

from collections import defaultdict
import json
from pathlib import Path
from threading import Lock
from typing import Callable, Dict, List, Optional, Sequence, Tuple

from app.ml.predictor import ChurnPredictor
from app.schemas.churn import (
    AnalyticsResponse,
    BreakdownItem,
    ChurnInput,
    DashboardCustomerRecord,
    DashboardResponse,
    DashboardSummary,
)


# Verified figures from Telecom_Customer_Churn_Prediction.ipynb and Customer_Churn_EDA_Report.pdf
EDA_BASELINE = {
    "dataset_name": "Telco Customer Churn Dataset",
    "total_customers": 7043,
    "churned_customers": 1869,
    "retained_customers": 5174,
    "overall_churn_rate_pct": 26.54,
    "by_contract": [
        {"label": "Monthly", "churn_rate_pct": 43.0, "note": "Highest churn segment"},
        {"label": "One year", "churn_rate_pct": 10.0, "note": "Strong retention"},
        {"label": "Two year", "churn_rate_pct": 3.0, "note": "Lowest churn segment"},
    ],
    "by_internet_service": [
        {"label": "Fiber optic", "churn_rate_pct": 42.0, "note": "Highest share of churn"},
        {"label": "DSL", "churn_rate_pct": 19.0, "note": "18-20% churn range"},
        {"label": "No", "churn_rate_pct": 7.4, "note": "Small base, very low churn"},
    ],
    "by_payment_method": [
        {"label": "Manual", "churn_rate_pct": 35.0, "note": "34-36% churn; 2,598 total churners reported in EDA"},
        {"label": "Bank transfer (automatic)", "churn_rate_pct": 9.5, "note": "<10% churn; 258 churned"},
        {"label": "Credit card (automatic)", "churn_rate_pct": 9.0, "note": "<10% churn; 232 churned"},
    ],
    "key_drivers": [
        {"factor": "Tenure 0-12 months", "impact": "50%+ churn rate in first year"},
        {"factor": "Tenure > 3 years", "impact": "<5% churn rate"},
        {"factor": "No Online Security", "impact": "~45% churn vs ~15% with Online Security"},
        {"factor": "Senior Citizens", "impact": "~42% churn rate"},
    ],
}

MODEL_COMPARISON = [
    {"model": "Logistic Regression", "accuracy_pct": 79.42, "selected": True, "precision_churn": 0.63, "recall_churn": 0.54},
    {"model": "Random Forest", "accuracy_pct": 78.42, "selected": False, "precision_churn": 0.62, "recall_churn": 0.48},
    {"model": "Decision Tree", "accuracy_pct": 71.75, "selected": False, "precision_churn": 0.47, "recall_churn": 0.47},
]

RISK_ORDER = ("Low", "Medium", "High")
CONTRACT_ORDER = ("Monthly", "One year", "Two year")
INTERNET_ORDER = ("Fiber optic", "DSL", "No")
PAYMENT_ORDER = ("Manual", "Bank transfer (automatic)", "Credit card (automatic)")
TENURE_GROUPS: List[Tuple[str, int, int]] = [
    ("0–6 mo", 0, 6),
    ("7–12 mo", 7, 12),
    ("13–24 mo", 13, 24),
    ("25–48 mo", 25, 48),
    ("49–72 mo", 49, 120),
]


def classify_tenure_group(tenure: int) -> str:
    for label, low, high in TENURE_GROUPS:
        if low <= tenure <= high:
            return label
    return "49–72 mo"


class DemoPortfolioService:
    """Loads dummy_customers.json, scores via ChurnPredictor, and caches isolated copies."""

    def __init__(self, data_dir: Path) -> None:
        self.dummy_customers_path = data_dir / "dummy_customers.json"
        self._lock = Lock()
        self._cache_key: Optional[Tuple[int, int, int]] = None
        self._cached_records: List[DashboardCustomerRecord] = []

    def get_scored_dummy_customers(
        self, predictor: ChurnPredictor
    ) -> List[DashboardCustomerRecord]:
        if not self.dummy_customers_path.exists():
            return []

        stat = self.dummy_customers_path.stat()
        key = (stat.st_mtime_ns, stat.st_size, id(predictor))

        with self._lock:
            if self._cache_key == key and self._cached_records:
                return [item.model_copy(deep=True) for item in self._cached_records]

            raw_records = json.loads(
                self.dummy_customers_path.read_text(encoding="utf-8")
            )
            scored: List[DashboardCustomerRecord] = []
            for item in raw_records:
                churn_input = ChurnInput(**item["input_data"])
                result = predictor.predict(churn_input, source="demo_seed")
                scored.append(
                    DashboardCustomerRecord(
                        id=item["id"],
                        customer_code=item["customer_code"],
                        customer_name=item["customer_name"],
                        segment=item["segment"],
                        input_data=churn_input,
                        churn_probability=result.churn_probability,
                        stay_probability=result.stay_probability,
                        churn_probability_pct=result.churn_probability_pct,
                        predicted_churn=result.predicted_churn,
                        prediction_label=result.prediction_label,
                        confidence_pct=result.confidence_pct,
                        risk_level=result.risk_level,
                    )
                )

            self._cached_records = scored
            self._cache_key = key
            return [item.model_copy(deep=True) for item in scored]

    @staticmethod
    def _group_records(
        records: Sequence[DashboardCustomerRecord],
        key_fn: Callable[[DashboardCustomerRecord], str],
        ordered_labels: Optional[Sequence[str]] = None,
    ) -> List[BreakdownItem]:
        portfolio_total = len(records)
        buckets: Dict[str, List[DashboardCustomerRecord]] = defaultdict(list)
        for rec in records:
            buckets[key_fn(rec)].append(rec)

        labels: List[str] = (
            list(ordered_labels)
            if ordered_labels is not None
            else sorted(buckets.keys(), key=lambda k: len(buckets[k]), reverse=True)
        )
        # Include any unexpected labels after ordered ones
        for key in buckets:
            if key not in labels:
                labels.append(key)

        items: List[BreakdownItem] = []
        for label in labels:
            group = buckets.get(label, [])
            total = len(group)
            if total == 0:
                items.append(
                    BreakdownItem(
                        label=label,
                        total=0,
                        share_pct=0.0,
                        churn_count=0,
                        churn_rate_pct=0.0,
                        avg_probability_pct=0.0,
                    )
                )
                continue

            churn_count = sum(1 for g in group if g.predicted_churn)
            avg_prob = sum(g.churn_probability_pct for g in group) / total
            share = (total / portfolio_total) * 100.0 if portfolio_total else 0.0
            items.append(
                BreakdownItem(
                    label=label,
                    total=total,
                    share_pct=round(share, 2),
                    churn_count=churn_count,
                    churn_rate_pct=round((churn_count / total) * 100.0, 2),
                    avg_probability_pct=round(avg_prob, 2),
                )
            )
        return items

    def build_dashboard(self, predictor: ChurnPredictor) -> DashboardResponse:
        customers = self.get_scored_dummy_customers(predictor)
        total = len(customers)
        churn_count = sum(1 for c in customers if c.predicted_churn)
        avg_prob = (
            round(sum(c.churn_probability_pct for c in customers) / total, 2)
            if total
            else 0.0
        )
        churn_rate = round((churn_count / total) * 100.0, 2) if total else 0.0

        summary = DashboardSummary(
            total_portfolio_customers=total,
            portfolio_predicted_churn=churn_count,
            portfolio_churn_rate_pct=churn_rate,
            portfolio_avg_probability_pct=avg_prob,
            high_risk_count=sum(1 for c in customers if c.risk_level == "High"),
            medium_risk_count=sum(1 for c in customers if c.risk_level == "Medium"),
            low_risk_count=sum(1 for c in customers if c.risk_level == "Low"),
        )
        contract_breakdown = self._group_records(
            customers, lambda c: c.input_data.contract, CONTRACT_ORDER
        )
        tenure_breakdown = self._group_records(
            customers,
            lambda c: classify_tenure_group(c.input_data.tenure),
            [label for label, _, _ in TENURE_GROUPS],
        )

        return DashboardResponse(
            summary=summary,
            model_info=predictor.get_model_info(),
            contract_breakdown=contract_breakdown,
            tenure_breakdown=tenure_breakdown,
            dummy_customers=customers,
        )

    def build_analytics(self, predictor: ChurnPredictor) -> AnalyticsResponse:
        customers = self.get_scored_dummy_customers(predictor)
        charges_vs_probability = [
            {
                "customer_code": c.customer_code,
                "customer_name": c.customer_name,
                "monthly_charges": c.input_data.monthly_charges,
                "total_charges": c.input_data.total_charges,
                "tenure": c.input_data.tenure,
                "churn_probability_pct": c.churn_probability_pct,
                "predicted_churn": c.predicted_churn,
                "risk_level": c.risk_level,
                "contract": c.input_data.contract,
                "internet_service": c.input_data.internet_service,
            }
            for c in customers
        ]

        portfolio_breakdown = {
            "total_customers": len(customers),
            "by_risk_level": [
                item.model_dump()
                for item in self._group_records(
                    customers, lambda c: c.risk_level, RISK_ORDER
                )
            ],
            "by_contract": [
                item.model_dump()
                for item in self._group_records(
                    customers, lambda c: c.input_data.contract, CONTRACT_ORDER
                )
            ],
            "by_tenure_group": [
                item.model_dump()
                for item in self._group_records(
                    customers,
                    lambda c: classify_tenure_group(c.input_data.tenure),
                    [label for label, _, _ in TENURE_GROUPS],
                )
            ],
            "by_internet_service": [
                item.model_dump()
                for item in self._group_records(
                    customers, lambda c: c.input_data.internet_service, INTERNET_ORDER
                )
            ],
            "by_payment_method": [
                item.model_dump()
                for item in self._group_records(
                    customers, lambda c: c.input_data.payment_method, PAYMENT_ORDER
                )
            ],
            "charges_vs_probability": charges_vs_probability,
        }
        return AnalyticsResponse(
            eda_baseline=EDA_BASELINE,
            portfolio_breakdown=portfolio_breakdown,
            model_comparison=MODEL_COMPARISON,
        )
