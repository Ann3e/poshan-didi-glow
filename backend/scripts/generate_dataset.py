"""
generate_dataset.py
--------------------
Generates a synthetic dataset for Uttar Pradesh districts that links
environmental/water indicators (inputs) to micronutrient indicators (outputs),
for training an XGBoost multi-output regression model.

INPUTS  (9 features):
    Rainfall_Actual_mm, Rainfall_Normal_mm, Rainfall_Departure_pct,
    GW_Depth_Pre, GW_Depth_Post, PM2.5, PM10, NO2, SO2

OUTPUTS (7 targets):
    Iron, B12, Vitamin_D, Magnesium, Iodine, Zinc, Calcium

The 23 base districts + their real Rainfall/GW/Pollution readings come from
the sheet you shared. Each district is expanded into many synthetic rows by
adding realistic noise/jitter to the inputs. The nutrient targets are NOT
random — they're generated from a set of domain-informed formulas (see
NUTRIENT ASSUMPTIONS below) plus noise, so the resulting dataset actually has
learnable signal for a model to pick up on. These formulas are illustrative
placeholders you should replace with real epidemiological data/coefficients
if you have them — they exist so the model has something meaningful to learn
from a real-world project.

Usage:
    python generate_dataset.py --n_per_district 60 --seed 42 \
        --output ../data/up_water_nutrition_synthetic.csv
"""

import argparse
import numpy as np
import pandas as pd

# ---------------------------------------------------------------------------
# 1. BASE DISTRICT DATA (taken directly from your sheet)
# ---------------------------------------------------------------------------
BASE_DISTRICTS = [
    {"District": "AYODHYA",        "Rainfall_Actual_mm": 20.1, "Rainfall_Normal_mm": 6.7,  "Rainfall_Departure_pct": 200, "GW_Depth_Pre": np.nan, "GW_Depth_Post": np.nan, "PM2.5": 48,     "PM10": 87,     "NO2": 29.5, "SO2": 5.2},
    {"District": "AZAMGARH",       "Rainfall_Actual_mm": 3.6,  "Rainfall_Normal_mm": 7.0,  "Rainfall_Departure_pct": -49, "GW_Depth_Pre": 6.23,   "GW_Depth_Post": 0.9,    "PM2.5": 36,     "PM10": 63,     "NO2": 23.5, "SO2": 4.7},
    {"District": "BAHRAICH",       "Rainfall_Actual_mm": 23.0, "Rainfall_Normal_mm": 12.3, "Rainfall_Departure_pct": 87,  "GW_Depth_Pre": np.nan, "GW_Depth_Post": np.nan, "PM2.5": 24.66,  "PM10": 38.39,  "NO2": 4.0,  "SO2": 19.79},
    {"District": "BALLIA",         "Rainfall_Actual_mm": 9.9,  "Rainfall_Normal_mm": 5.7,  "Rainfall_Departure_pct": 73,  "GW_Depth_Pre": 3.15,   "GW_Depth_Post": 0.48,   "PM2.5": 20.3,   "PM10": 35.76,  "NO2": 4.01, "SO2": 19.48},
    {"District": "BALRAMPUR",      "Rainfall_Actual_mm": 33.1, "Rainfall_Normal_mm": 5.7,  "Rainfall_Departure_pct": 480, "GW_Depth_Pre": 4.26,   "GW_Depth_Post": 2.3,    "PM2.5": 19.98,  "PM10": 35.24,  "NO2": 4.36, "SO2": 18.26},
    {"District": "JAUNPUR",        "Rainfall_Actual_mm": 0.3,  "Rainfall_Normal_mm": 5.9,  "Rainfall_Departure_pct": -96, "GW_Depth_Pre": 15.99,  "GW_Depth_Post": 2.84,   "PM2.5": 65,     "PM10": 97,     "NO2": 21.4, "SO2": 61.8},
    {"District": "KANNAUJ",        "Rainfall_Actual_mm": 22.3, "Rainfall_Normal_mm": 8.0,  "Rainfall_Departure_pct": 178, "GW_Depth_Pre": 1.46,   "GW_Depth_Post": 2.48,   "PM2.5": 100,    "PM10": 159,    "NO2": 25.5, "SO2": 63.1},
    {"District": "KANPUR CITY",    "Rainfall_Actual_mm": 31.6, "Rainfall_Normal_mm": 10.3, "Rainfall_Departure_pct": 209, "GW_Depth_Pre": 24.65,  "GW_Depth_Post": 25.25,  "PM2.5": 122,    "PM10": 187,    "NO2": 4.6,  "SO2": 36.0},
    {"District": "KAUSHAMBI",      "Rainfall_Actual_mm": 6.7,  "Rainfall_Normal_mm": 5.7,  "Rainfall_Departure_pct": 17,  "GW_Depth_Pre": 15.28,  "GW_Depth_Post": 16.29,  "PM2.5": 113,    "PM10": 184,    "NO2": 4.4,  "SO2": 40.4},
    {"District": "KHERI",          "Rainfall_Actual_mm": 16.9, "Rainfall_Normal_mm": 14.1, "Rainfall_Departure_pct": 20,  "GW_Depth_Pre": 3.32,   "GW_Depth_Post": 1.73,   "PM2.5": 31.8,   "PM10": 48.88,  "NO2": 2.35, "SO2": 1.98},
    {"District": "LUCKNOW",        "Rainfall_Actual_mm": 24.9, "Rainfall_Normal_mm": 7.9,  "Rainfall_Departure_pct": 215, "GW_Depth_Pre": 4.65,   "GW_Depth_Post": 5.52,   "PM2.5": 32.96,  "PM10": 56.1,   "NO2": 2.52, "SO2": 1.52},
    {"District": "FATEHPUR",       "Rainfall_Actual_mm": 6.5,  "Rainfall_Normal_mm": 7.0,  "Rainfall_Departure_pct": -7,  "GW_Depth_Pre": 12.73,  "GW_Depth_Post": 9.47,   "PM2.5": 41.61,  "PM10": 69.2,   "NO2": 2.7,  "SO2": 1.45},
    {"District": "GHAZIPUR",       "Rainfall_Actual_mm": 5.8,  "Rainfall_Normal_mm": 5.6,  "Rainfall_Departure_pct": 4,   "GW_Depth_Pre": 4.8,    "GW_Depth_Post": 3.3,    "PM2.5": 36.52,  "PM10": 66.89,  "NO2": 2.65, "SO2": 1.4},
    {"District": "GONDA",          "Rainfall_Actual_mm": 16.2, "Rainfall_Normal_mm": 6.8,  "Rainfall_Departure_pct": 138, "GW_Depth_Pre": 2.8,    "GW_Depth_Post": 2.6,    "PM2.5": 44.23,  "PM10": 82.56,  "NO2": 2.59, "SO2": 1.4},
    {"District": "GORAKHPUR",      "Rainfall_Actual_mm": 8.3,  "Rainfall_Normal_mm": 11.2, "Rainfall_Departure_pct": -26, "GW_Depth_Pre": 5.18,   "GW_Depth_Post": 6.19,   "PM2.5": 62.04,  "PM10": 114.16, "NO2": 2.78, "SO2": 1.3},
    {"District": "MIRZAPUR",       "Rainfall_Actual_mm": 9.0,  "Rainfall_Normal_mm": 11.4, "Rainfall_Departure_pct": -21, "GW_Depth_Pre": 13.65,  "GW_Depth_Post": 1.35,   "PM2.5": 40.7,   "PM10": 79.0,   "NO2": 2.6,  "SO2": 1.49},
    {"District": "PRATAPGARH",     "Rainfall_Actual_mm": 5.6,  "Rainfall_Normal_mm": 8.4,  "Rainfall_Departure_pct": -33, "GW_Depth_Pre": 3.36,   "GW_Depth_Post": 4.69,   "PM2.5": 38.76,  "PM10": 75.8,   "NO2": 2.57, "SO2": 1.39},
    {"District": "PRAYAGRAJ",      "Rainfall_Actual_mm": 9.1,  "Rainfall_Normal_mm": 7.6,  "Rainfall_Departure_pct": 20,  "GW_Depth_Pre": np.nan, "GW_Depth_Post": np.nan, "PM2.5": 46.14,  "PM10": 89.92,  "NO2": 2.42, "SO2": 1.66},
    {"District": "RAE BAREILLY",   "Rainfall_Actual_mm": 5.6,  "Rainfall_Normal_mm": 2.3,  "Rainfall_Departure_pct": 141, "GW_Depth_Pre": np.nan, "GW_Depth_Post": np.nan, "PM2.5": 59.26,  "PM10": 126.99, "NO2": 2.91, "SO2": 1.2},
    {"District": "SANT KABIR NAGAR","Rainfall_Actual_mm": 0.3, "Rainfall_Normal_mm": 7.7,  "Rainfall_Departure_pct": -97, "GW_Depth_Pre": 2.46,   "GW_Depth_Post": 3.59,   "PM2.5": 60.45,  "PM10": 130.36, "NO2": 2.48, "SO2": 1.69},
    {"District": "SHRAWASTI NAGAR","Rainfall_Actual_mm": 31.1, "Rainfall_Normal_mm": 20.7, "Rainfall_Departure_pct": 50,  "GW_Depth_Pre": 2.47,   "GW_Depth_Post": 4.59,   "PM2.5": 302.21, "PM10": 159.77, "NO2": 7.08, "SO2": 19.74},
    {"District": "SITAPUR",        "Rainfall_Actual_mm": 9.7,  "Rainfall_Normal_mm": 8.7,  "Rainfall_Departure_pct": 12,  "GW_Depth_Pre": 2.46,   "GW_Depth_Post": 2.58,   "PM2.5": 59.4,   "PM10": 163.07, "NO2": 7.07, "SO2": 19.79},
    {"District": "SONBHADRA",      "Rainfall_Actual_mm": 10.6, "Rainfall_Normal_mm": 9.9,  "Rainfall_Departure_pct": 7,   "GW_Depth_Pre": 5.44,   "GW_Depth_Post": 7.32,   "PM2.5": 34.71,  "PM10": 89.4,   "NO2": 4.04, "SO2": 13.5},
    {"District": "SIDDHARTH NAGAR","Rainfall_Actual_mm": 9.6,  "Rainfall_Normal_mm": 13.4, "Rainfall_Departure_pct": -28, "GW_Depth_Pre": 2.75,   "GW_Depth_Post": 2.9,    "PM2.5": 32.04,  "PM10": 79.94,  "NO2": 3.92, "SO2": 13.81},
    {"District": "VARANASI",       "Rainfall_Actual_mm": 9.7,  "Rainfall_Normal_mm": 7.7,  "Rainfall_Departure_pct": 25,  "GW_Depth_Pre": 3.63,   "GW_Depth_Post": 0.99,   "PM2.5": 29.4,   "PM10": 70.31,  "NO2": 4.04, "SO2": 13.53},
]

INPUT_COLS = ["Rainfall_Actual_mm", "Rainfall_Normal_mm", "Rainfall_Departure_pct",
              "GW_Depth_Pre", "GW_Depth_Post", "PM2.5", "PM10", "NO2", "SO2"]

TARGET_COLS = ["Iron", "B12", "Vitamin_D", "Magnesium", "Iodine", "Zinc", "Calcium"]

# Physiologically plausible ranges used to clip the synthetic targets.
TARGET_RANGES = {
    "Iron":      (40, 170),   # ug/dL, serum iron
    "B12":       (150, 900),  # pg/mL
    "Vitamin_D": (8, 45),     # ng/mL
    "Magnesium": (1.3, 2.5),  # mg/dL
    "Iodine":    (40, 300),   # ug/L, urinary iodine
    "Zinc":      (55, 130),   # ug/dL
    "Calcium":   (7.0, 11.0), # mg/dL
}


def _zscore(x: np.ndarray) -> np.ndarray:
    mu, sd = np.nanmean(x), np.nanstd(x)
    sd = sd if sd > 1e-9 else 1.0
    return (x - mu) / sd


def _fill_missing_gw(df: pd.DataFrame) -> pd.DataFrame:
    """A few base districts had blank GW readings in the sheet -> impute with
    the district-level median so jitter has something to work with."""
    for col in ["GW_Depth_Pre", "GW_Depth_Post"]:
        df[col] = df[col].fillna(df[col].median())
    return df


def generate_synthetic_dataset(n_per_district: int = 60, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    base_df = pd.DataFrame(BASE_DISTRICTS)
    base_df = _fill_missing_gw(base_df)

    rows = []
    for _, d in base_df.iterrows():
        for _ in range(n_per_district):
            row = {"State": "Uttar Pradesh", "District": d["District"]}
            # jitter each input feature with +/-15% relative gaussian noise
            for col in INPUT_COLS:
                base_val = d[col]
                noise_sd = max(abs(base_val) * 0.15, 0.5)
                row[col] = base_val + rng.normal(0, noise_sd)
            rows.append(row)

    df = pd.DataFrame(rows)
    # Rainfall_Actual and PM values can't be negative in reality
    for col in ["Rainfall_Actual_mm", "Rainfall_Normal_mm", "PM2.5", "PM10", "NO2", "SO2",
                "GW_Depth_Pre", "GW_Depth_Post"]:
        df[col] = df[col].clip(lower=0)

    # -----------------------------------------------------------------
    # NUTRIENT ASSUMPTIONS (illustrative — swap in real coefficients if
    # you have epidemiological data for your project):
    #   * pollution_index   = mean z-score of PM2.5, PM10, NO2, SO2
    #   * rainfall_deficit  = -z-score(Rainfall_Departure_pct)  (drought signal)
    #   * gw_depletion      = z-score(GW_Depth_Post - GW_Depth_Pre)
    #        (water table getting deeper -> more depletion)
    #   Vitamin D  drops with air pollution (less usable UVB)
    #   Iron       drops with rainfall deficit (poor crop yield -> dietary iron)
    #   B12        drops mildly with pollution/urbanization proxy
    #   Magnesium, Iodine, Zinc, Calcium drop with groundwater depletion
    #     (soil/water mineral availability)
    # -----------------------------------------------------------------
    pollution_index = np.nanmean(
        np.vstack([_zscore(df[c].values) for c in ["PM2.5", "PM10", "NO2", "SO2"]]), axis=0
    )
    rainfall_deficit = -_zscore(df["Rainfall_Departure_pct"].values)
    gw_depletion = _zscore((df["GW_Depth_Post"] - df["GW_Depth_Pre"]).values)

    n = len(df)

    def make_target(name, base, weights, noise_sd):
        val = np.full(n, base, dtype=float)
        for factor, w in weights:
            val += w * factor
        val += rng.normal(0, noise_sd, size=n)
        lo, hi = TARGET_RANGES[name]
        return np.clip(val, lo, hi)

    df["Iron"] = make_target("Iron", base=110, weights=[(rainfall_deficit, -18), (pollution_index, -5)], noise_sd=8)
    df["B12"] = make_target("B12", base=480, weights=[(pollution_index, -35)], noise_sd=40)
    df["Vitamin_D"] = make_target("Vitamin_D", base=24, weights=[(pollution_index, -6)], noise_sd=3)
    df["Magnesium"] = make_target("Magnesium", base=2.0, weights=[(gw_depletion, -0.12), (rainfall_deficit, -0.05)], noise_sd=0.12)
    df["Iodine"] = make_target("Iodine", base=150, weights=[(gw_depletion, -18)], noise_sd=15)
    df["Zinc"] = make_target("Zinc", base=95, weights=[(gw_depletion, -8), (pollution_index, -4)], noise_sd=7)
    df["Calcium"] = make_target("Calcium", base=9.2, weights=[(gw_depletion, -0.18)], noise_sd=0.4)

    ordered_cols = ["State", "District"] + INPUT_COLS + TARGET_COLS
    return df[ordered_cols].reset_index(drop=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--n_per_district", type=int, default=60,
                         help="Number of synthetic rows to generate per district")
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--output", type=str, default="../data/up_water_nutrition_synthetic.csv")
    args = parser.parse_args()

    dataset = generate_synthetic_dataset(args.n_per_district, args.seed)
    dataset.to_csv(args.output, index=False)
    print(f"Saved {len(dataset)} rows -> {args.output}")
    print(dataset.head())
