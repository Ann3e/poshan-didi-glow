"""FastAPI service for the trained nutrient XGBoost model."""

from __future__ import annotations

import os
import csv
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

ROOT = Path(__file__).resolve().parent
MODEL_PATH = ROOT / "models" / "nutrient_xgboost_model.pkl"
DATA_PATH = ROOT / "data" / "up_water_nutrition_synthetic.csv"
USERS_PATH = ROOT / "data" / "users.csv"

INPUT_COLS = [
    "Rainfall_Actual_mm", "Rainfall_Normal_mm", "Rainfall_Departure_pct",
    "GW_Depth_Pre", "GW_Depth_Post", "PM2.5", "PM10", "NO2", "SO2",
]
TARGET_COLS = ["Iron", "B12", "Vitamin_D", "Magnesium", "Iodine", "Zinc", "Calcium"]
SCORE_TARGET_ORDER = ["Iron", "Vitamin_D", "B12", "Calcium", "Zinc", "Magnesium", "Iodine"]
TARGET_RANGES = {
    "Iron": (40.0, 170.0), "Vitamin_D": (8.0, 45.0), "B12": (150.0, 900.0),
    "Calcium": (7.0, 11.0), "Zinc": (55.0, 130.0), "Magnesium": (1.3, 2.5),
    "Iodine": (40.0, 300.0),
}

app = FastAPI(title="Poshan Nutrient XGBoost API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_artifact: dict | None = None
_dataset: pd.DataFrame | None = None


def load_model() -> dict:
    global _artifact
    if _artifact is None:
        if not MODEL_PATH.exists():
            raise HTTPException(status_code=503, detail=f"Model not found: {MODEL_PATH}")
        _artifact = joblib.load(MODEL_PATH)
    return _artifact


def load_dataset() -> pd.DataFrame:
    global _dataset
    if _dataset is None:
        if not DATA_PATH.exists():
            raise HTTPException(status_code=503, detail=f"Training data not found: {DATA_PATH}")
        _dataset = pd.read_csv(DATA_PATH)
    return _dataset


def _normalise(value: str) -> str:
    return value.strip().upper()


def lookup_environment(state: str, district: str) -> dict[str, float]:
    dataset = load_dataset()
    state_rows = dataset[dataset["State"].astype(str).map(_normalise) == _normalise(state)]
    district_rows = state_rows[state_rows["District"].astype(str).map(_normalise) == _normalise(district)]
    rows = district_rows if not district_rows.empty else state_rows
    rows = rows if not rows.empty else dataset
    if rows.empty:
        raise HTTPException(status_code=503, detail="Training dataset has no rows")
    return {column: float(rows[column].mean()) for column in INPUT_COLS}


def predictions_to_risk(predictions: dict[str, float]) -> list[float]:
    # The model predicts lab measurements; the UI consumes deficiency risk.
    return [
        float(np.clip((high - predictions[target]) / (high - low), 0.0, 1.0))
        for target in SCORE_TARGET_ORDER
        for low, high in [TARGET_RANGES[target]]
    ]


class PredictRequest(BaseModel):
    state: str = Field(min_length=1)
    district: str = Field(min_length=1)
    diet: str = Field(pattern="^(veg|non-veg)$")
    age: int = Field(ge=13, le=100)
    height_cm: float = Field(gt=0)
    weight_kg: float = Field(gt=0)
    urban: bool


class PredictResponse(BaseModel):
    scores: list[float]
    nutrients: list[str]


class UserProfile(BaseModel):
    name: str = Field(min_length=1)
    age: int = Field(ge=13, le=100)
    height: float = Field(gt=0)
    weight: float = Field(gt=0)
    diet: str = Field(pattern="^(veg|non-veg)$")
    state: str = Field(min_length=1)
    district: str = Field(min_length=1)
    area: str = Field(pattern="^(urban|rural)$")
    goals: list[str] = Field(default_factory=list)


@app.get("/health")
def health() -> dict:
    artifact = load_model()
    return {
        "ok": True,
        "model_loaded": artifact.get("using_xgboost") is True,
        "model_type": type(artifact["model"].estimators_[0]).__name__,
    }


@app.post("/users", status_code=201)
def register_user(profile: UserProfile) -> dict[str, str]:
    """Append a completed onboarding profile to the user records CSV."""
    USERS_PATH.parent.mkdir(parents=True, exist_ok=True)
    artifact = load_model()
    environment = lookup_environment(profile.state, profile.district)
    model_input = np.array([[environment[column] for column in artifact["input_columns"]]], dtype=float)
    raw_prediction = artifact["model"].predict(model_input)[0]
    predictions = dict(zip(artifact["target_columns"], raw_prediction))
    risk_scores = predictions_to_risk(predictions)
    columns = [
        "user_id", "created_at", "name", "age", "height", "weight", "diet",
        "state", "district", "area", "goals", "iron_risk", "vitamin_d_risk",
        "b12_risk", "zinc_risk", "calcium_risk", "magnesium_risk", "iodine_risk",
    ]
    new_file = not USERS_PATH.exists() or USERS_PATH.stat().st_size == 0
    try:
        with USERS_PATH.open("a", newline="", encoding="utf-8") as users_file:
            writer = csv.DictWriter(users_file, fieldnames=columns)
            if new_file:
                writer.writeheader()
            writer.writerow({
                "user_id": str(uuid4()),
                "created_at": datetime.now(timezone.utc).isoformat(),
                "name": profile.name.strip(),
                "age": profile.age,
                "height": profile.height,
                "weight": profile.weight,
                "diet": profile.diet,
                "state": profile.state.strip(),
                "district": profile.district.strip(),
                "area": profile.area,
                "goals": "|".join(profile.goals),
                "iron_risk": risk_scores[0],
                "vitamin_d_risk": risk_scores[1],
                "b12_risk": risk_scores[2],
                "calcium_risk": risk_scores[3],
                "zinc_risk": risk_scores[4],
                "magnesium_risk": risk_scores[5],
                "iodine_risk": risk_scores[6],
            })
    except OSError as exc:
        raise HTTPException(status_code=500, detail="Could not save user profile") from exc
    return {"status": "created"}


@app.post("/predict", response_model=PredictResponse)
def predict(body: PredictRequest) -> PredictResponse:
    artifact = load_model()
    environment = lookup_environment(body.state, body.district)
    model_input = np.array([[environment[column] for column in artifact["input_columns"]]], dtype=float)
    raw_prediction = artifact["model"].predict(model_input)[0]
    predictions = dict(zip(artifact["target_columns"], raw_prediction))
    return PredictResponse(scores=predictions_to_risk(predictions), nutrients=SCORE_TARGET_ORDER)


def predict_nutrients(input_dict: dict) -> dict[str, float]:
    """Predict raw nutrient measurements from the nine model input features."""
    artifact = load_model()
    missing = [column for column in artifact["input_columns"] if column not in input_dict]
    if missing:
        raise ValueError(f"Missing required input feature(s): {missing}")
    model_input = np.array([[input_dict[column] for column in artifact["input_columns"]]], dtype=float)
    prediction = artifact["model"].predict(model_input)[0]
    return {column: float(value) for column, value in zip(artifact["target_columns"], prediction)}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", "8000")))