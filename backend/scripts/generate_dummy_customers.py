"""Reproducible generator for 150 synthetic telecom customer profiles.

Preserves the original 12 profiles from dummy_customers_12_backup.json and
deterministically generates 138 additional diverse profiles using seed=42.
"""

import json
from pathlib import Path
import random
import sys
from typing import Any, Dict, List

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.schemas.churn import ChurnInput  # noqa: E402

FIRST_NAMES = [
    "Aarav", "Aditi", "Akash", "Amrita", "Ananya", "Anirudh", "Arjun", "Aryan",
    "Bhavna", "Chaitanya", "Deepak", "Devika", "Dhruv", "Divya", "Esha", "Farhan",
    "Gaurav", "Gayatri", "Harsh", "Ishaan", "Jhanvi", "Kabir", "Kalyani", "Karan",
    "Kavya", "Keerthi", "Kunal", "Lakshmi", "Madhav", "Manish", "Meera", "Mihir",
    "Nandini", "Neha", "Nikhil", "Nisha", "Omkar", "Pallavi", "Pranav", "Priya",
    "Rahul", "Rajesh", "Rhea", "Rishabh", "Ritika", "Rohan", "Roshni", "Sagar",
    "Sahil", "Sakshi", "Sameer", "Sanya", "Shruti", "Siddharth", "Simran", "Sneha",
    "Surya", "Tanvi", "Tarun", "Uday", "Vaishali", "Varun", "Vedant", "Vidya",
    "Vikram", "Vivek", "Yash", "Zoya",
]

LAST_NAMES = [
    "Agarwal", "Ahuja", "Bansal", "Bhat", "Bhatia", "Bose", "Chatterjee", "Chauhan",
    "Chopra", "Das", "Desai", "Deshmukh", "Dutta", "Gandhi", "Ghosh", "Goyal",
    "Gupta", "Iyer", "Jain", "Joshi", "Kapoor", "Kaul", "Khanna", "Kulkarni",
    "Kumar", "Malhotra", "Mehta", "Menon", "Mishra", "Mukherjee", "Nair", "Nambiar",
    "Pandey", "Patel", "Pillai", "Prasad", "Rao", "Reddy", "Roy", "Saini",
    "Saxena", "Sen", "Sethi", "Shah", "Sharma", "Shukla", "Singh", "Sinha",
    "Srivastava", "Subramanian", "Thakur", "Tiwari", "Trivedi", "Varma", "Verma", "Yadav",
]


def _pick_segment(
    tenure: int,
    contract: str,
    internet_service: str,
    senior_citizen: str,
    payment_method: str,
) -> str:
    if internet_service == "No":
        return "Long-Term Voice Only" if tenure >= 24 else "Voice-Only Basic"
    if tenure <= 6 and contract == "Monthly":
        return f"New {internet_service} Monthly"
    if senior_citizen == "Yes":
        return f"Senior {internet_service} {contract}"
    if contract == "Two year" and payment_method != "Manual":
        return f"Loyal {internet_service} Auto-Pay"
    if contract == "One year":
        return f"Mid-Term {internet_service} One-Year"
    return f"{internet_service} {contract} User"


def generate_customers(
    backup_path: Path, output_path: Path, target_count: int = 150, seed: int = 42
) -> List[Dict[str, Any]]:
    rng = random.Random(seed)
    existing: List[Dict[str, Any]] = json.loads(
        backup_path.read_text(encoding="utf-8")
    )

    records: List[Dict[str, Any]] = []
    used_ids = set()
    used_codes = set()
    used_names = set()

    for item in existing:
        ChurnInput(**item["input_data"])
        records.append(item)
        used_ids.add(item["id"])
        used_codes.add(item["customer_code"])
        used_names.add(item["customer_name"])

    idx = len(records) + 1
    code_num = 2001

    while len(records) < target_count:
        cust_id = f"demo-cust-{idx:03d}"
        while cust_id in used_ids:
            idx += 1
            cust_id = f"demo-cust-{idx:03d}"

        cust_code = f"TEL-{code_num}"
        while cust_code in used_codes:
            code_num += 1
            cust_code = f"TEL-{code_num}"

        # Pick unique fictional display name
        name = f"{rng.choice(FIRST_NAMES)} {rng.choice(LAST_NAMES)}"
        while name in used_names:
            name = f"{rng.choice(FIRST_NAMES)} {rng.choice(LAST_NAMES)}"

        gender = rng.choice(["Male", "Female"])
        senior_citizen = "Yes" if rng.random() < 0.17 else "No"
        partner = "Yes" if rng.random() < 0.48 else "No"
        dependents = "Yes" if (partner == "Yes" and rng.random() < 0.50) or rng.random() < 0.12 else "No"

        contract = rng.choices(
            ["Monthly", "One year", "Two year"],
            weights=[0.54, 0.22, 0.24],
            k=1,
        )[0]

        if contract == "Monthly":
            tenure = rng.choices(
                [0, rng.randint(1, 6), rng.randint(7, 12), rng.randint(13, 24), rng.randint(25, 48), rng.randint(49, 72)],
                weights=[0.03, 0.34, 0.22, 0.18, 0.14, 0.09],
                k=1,
            )[0]
        elif contract == "One year":
            tenure = rng.choices(
                [rng.randint(3, 12), rng.randint(13, 24), rng.randint(25, 48), rng.randint(49, 72)],
                weights=[0.14, 0.26, 0.36, 0.24],
                k=1,
            )[0]
        else:
            tenure = rng.choices(
                [rng.randint(6, 24), rng.randint(25, 48), rng.randint(49, 72)],
                weights=[0.12, 0.33, 0.55],
                k=1,
            )[0]

        internet_service = rng.choices(
            ["Fiber optic", "DSL", "No"],
            weights=[0.44, 0.34, 0.22],
            k=1,
        )[0]

        phone_service = "No" if (internet_service == "DSL" and rng.random() < 0.24) else "Yes"
        multiple_lines = "Yes" if (phone_service == "Yes" and rng.random() < 0.46) else "No"

        if internet_service == "No":
            online_security = "No"
            online_backup = "No"
            device_protection = "No"
            tech_support = "No"
            streaming_tv = "No"
            streaming_movies = "No"
        else:
            sticky_prob = 0.58 if contract != "Monthly" else 0.24
            online_security = "Yes" if rng.random() < sticky_prob else "No"
            online_backup = "Yes" if rng.random() < (sticky_prob + 0.08) else "No"
            device_protection = "Yes" if rng.random() < (sticky_prob + 0.05) else "No"
            tech_support = "Yes" if rng.random() < sticky_prob else "No"
            stream_prob = 0.52 if internet_service == "Fiber optic" else 0.30
            streaming_tv = "Yes" if rng.random() < stream_prob else "No"
            streaming_movies = "Yes" if rng.random() < stream_prob else "No"

        if contract == "Monthly":
            payment_method = rng.choices(
                ["Manual", "Bank transfer (automatic)", "Credit card (automatic)"],
                weights=[0.62, 0.19, 0.19],
                k=1,
            )[0]
        else:
            payment_method = rng.choices(
                ["Manual", "Bank transfer (automatic)", "Credit card (automatic)"],
                weights=[0.30, 0.35, 0.35],
                k=1,
            )[0]

        paperless_billing = (
            "Yes"
            if (internet_service == "Fiber optic" and rng.random() < 0.75) or rng.random() < 0.50
            else "No"
        )

        # Realistic pricing consistent with Telco dataset ($18.25 - $118.75)
        if internet_service == "No":
            monthly = 19.2 + (5.2 if multiple_lines == "Yes" else 0.0) + rng.uniform(-0.9, 2.2)
        elif internet_service == "DSL":
            base = 24.5 if phone_service == "No" else 44.5
            addons = sum(
                [
                    5.0 if online_security == "Yes" else 0.0,
                    5.0 if online_backup == "Yes" else 0.0,
                    5.0 if device_protection == "Yes" else 0.0,
                    5.0 if tech_support == "Yes" else 0.0,
                    8.5 if streaming_tv == "Yes" else 0.0,
                    8.5 if streaming_movies == "Yes" else 0.0,
                    4.5 if multiple_lines == "Yes" else 0.0,
                ]
            )
            monthly = base + addons + rng.uniform(-2.0, 2.5)
        else:
            base = 70.0
            addons = sum(
                [
                    5.0 if online_security == "Yes" else 0.0,
                    5.0 if online_backup == "Yes" else 0.0,
                    5.0 if device_protection == "Yes" else 0.0,
                    5.0 if tech_support == "Yes" else 0.0,
                    9.5 if streaming_tv == "Yes" else 0.0,
                    9.5 if streaming_movies == "Yes" else 0.0,
                    5.0 if multiple_lines == "Yes" else 0.0,
                ]
            )
            monthly = base + addons + rng.uniform(-1.5, 3.5)

        monthly_charges = round(min(max(monthly, 18.25), 118.75), 2)
        if tenure == 0:
            total_charges = 0.0
        else:
            total_charges = round(
                max(monthly_charges, tenure * monthly_charges * rng.uniform(0.93, 1.07)),
                2,
            )

        input_data = {
            "gender": gender,
            "senior_citizen": senior_citizen,
            "partner": partner,
            "dependents": dependents,
            "tenure": tenure,
            "phone_service": phone_service,
            "multiple_lines": multiple_lines,
            "internet_service": internet_service,
            "online_security": online_security,
            "online_backup": online_backup,
            "device_protection": device_protection,
            "tech_support": tech_support,
            "streaming_tv": streaming_tv,
            "streaming_movies": streaming_movies,
            "contract": contract,
            "paperless_billing": paperless_billing,
            "payment_method": payment_method,
            "monthly_charges": monthly_charges,
            "total_charges": total_charges,
        }

        ChurnInput(**input_data)

        segment = _pick_segment(
            tenure, contract, internet_service, senior_citizen, payment_method
        )

        records.append(
            {
                "id": cust_id,
                "customer_code": cust_code,
                "customer_name": name,
                "segment": segment,
                "input_data": input_data,
            }
        )
        used_ids.add(cust_id)
        used_codes.add(cust_code)
        used_names.add(name)
        idx += 1
        code_num += 1

    output_path.write_text(json.dumps(records, indent=2), encoding="utf-8")
    return records


if __name__ == "__main__":
    data_dir = BACKEND_DIR / "data"
    generated = generate_customers(
        backup_path=data_dir / "dummy_customers_12_backup.json",
        output_path=data_dir / "dummy_customers.json",
        target_count=150,
        seed=42,
    )
    print(f"Generated {len(generated)} synthetic customer records.")
