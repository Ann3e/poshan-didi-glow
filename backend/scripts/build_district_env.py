"""
Build district_env.json from the same CSV used to train XGBoost.

Usage (from repo root):
  python backend/scripts/build_district_env.py path/to/your_file.csv

Output: backend/data/district_env.json
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import pandas as pd

ENV_COLS = [
    "Rainfall_Actual_mm",
    "Rainfall_Normal_mm",
    "Rainfall_Departure_pct",
    "GW_Depth_Pre",
    "GW_Depth_Post",
    "Calcium",
    "Chloride",
    "PM2_5",
    "PM10",
    "NO2",
    "SO2",
]


def norm_key(state: str, district: str) -> str:
    return f"{state.strip()}|{district.strip().upper()}"


def main() -> None:
    if len(sys.argv) < 2:
        print("Usage: python backend/scripts/build_district_env.py <training.csv>")
        sys.exit(1)

    csv_path = Path(sys.argv[1])
    out_path = Path(__file__).resolve().parents[1] / "data" / "district_env.json"

    df = pd.read_csv(csv_path)
    for col in ENV_COLS:
        if col not in df.columns:
            raise SystemExit(f"Missing column in CSV: {col}")

    grouped = (
        df.groupby(["State", "District"], as_index=False)[ENV_COLS]
        .mean()
        .astype(float)
    )

    districts: dict[str, dict[str, float]] = {}
    for _, row in grouped.iterrows():
        key = norm_key(str(row["State"]), str(row["District"]))
        districts[key] = {c: float(row[c]) for c in ENV_COLS}

    global_defaults = {c: float(df[c].mean()) for c in ENV_COLS}

    payload = {"global_defaults": global_defaults, "districts": districts}
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"Wrote {len(districts)} districts → {out_path}")


if __name__ == "__main__":
    main()
