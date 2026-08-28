"""
train_model.py
---------------
Trains a multi-output regression model that predicts 7 micronutrient
indicators from 9 rainfall/groundwater/pollution features, and saves it
as a single .pkl file the backend can load at inference time.

Inputs  (X): Rainfall_Actual_mm, Rainfall_Normal_mm, Rainfall_Departure_pct,
             GW_Depth_Pre, GW_Depth_Post, PM2.5, PM10, NO2, SO2
Outputs (y): Iron, B12, Vitamin_D, Magnesium, Iodine, Zinc, Calcium

Uses XGBoost (XGBRegressor) wrapped in sklearn's MultiOutputRegressor, since
a single XGBRegressor only predicts one target at a time. If xgboost isn't
installed in the current environment, this falls back to sklearn's
GradientBoostingRegressor with the same interface so the pipeline still runs
end-to-end -- install xgboost (`pip install xgboost`) for the real model.

Usage:
    python train_model.py --data ../data/up_water_nutrition_synthetic.csv \
        --output ../models/nutrient_xgboost_model.pkl
"""

import argparse
import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.multioutput import MultiOutputRegressor
from sklearn.metrics import mean_absolute_error, r2_score

INPUT_COLS = ["Rainfall_Actual_mm", "Rainfall_Normal_mm", "Rainfall_Departure_pct",
              "GW_Depth_Pre", "GW_Depth_Post", "PM2.5", "PM10", "NO2", "SO2"]

TARGET_COLS = ["Iron", "B12", "Vitamin_D", "Magnesium", "Iodine", "Zinc", "Calcium"]

try:
    from xgboost import XGBRegressor
    USING_XGBOOST = True
except Exception as exc:
    from sklearn.ensemble import GradientBoostingRegressor as XGBRegressor
    USING_XGBOOST = False
    XGBOOST_IMPORT_ERROR = exc


def build_estimator():
    if USING_XGBOOST:
        base = XGBRegressor(
            n_estimators=300,
            max_depth=4,
            learning_rate=0.05,
            subsample=0.8,
            colsample_bytree=0.8,
            random_state=42,
            n_jobs=-1,
        )
    else:
        base = XGBRegressor(
            n_estimators=300,
            max_depth=3,
            learning_rate=0.05,
            subsample=0.8,
            random_state=42,
        )
    return MultiOutputRegressor(base)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", type=str, default="../data/up_water_nutrition_synthetic.csv")
    parser.add_argument("--output", type=str, default="../models/nutrient_xgboost_model.pkl")
    parser.add_argument("--test_size", type=float, default=0.2)
    args = parser.parse_args()

    if USING_XGBOOST:
        print("Backend model type: XGBoost")
    else:
        print(f"Backend model type: sklearn GradientBoosting (XGBoost unavailable: {XGBOOST_IMPORT_ERROR})")

    df = pd.read_csv(args.data)
    X = df[INPUT_COLS].values
    y = df[TARGET_COLS].values

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=args.test_size, random_state=42
    )

    model = build_estimator()
    model.fit(X_train, y_train)

    preds = model.predict(X_test)
    print("\nPer-target evaluation on held-out test set:")
    print(f"{'Target':<12}{'MAE':>10}{'R2':>10}")
    for i, col in enumerate(TARGET_COLS):
        mae = mean_absolute_error(y_test[:, i], preds[:, i])
        r2 = r2_score(y_test[:, i], preds[:, i])
        print(f"{col:<12}{mae:>10.3f}{r2:>10.3f}")

    # Bundle everything the backend needs to run inference later
    artifact = {
        "model": model,
        "input_columns": INPUT_COLS,
        "target_columns": TARGET_COLS,
        "using_xgboost": USING_XGBOOST,
    }
    joblib.dump(artifact, args.output)
    print(f"\nSaved model artifact -> {args.output}")


if __name__ == "__main__":
    main()
