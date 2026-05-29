"""
Nutrient deficiency baseline API (XGBoost MultiOutputRegressor).

Place trained artifacts in backend/models/:
  - nutrient_model.pkl
  - le_state.pkl
  - le_district.pkl
  - feature_cols.pkl (optional; falls back to FEATURE_COLS below)

Run: uvicorn main:app --reload --port 8000
"""

from __future__ import annotations

import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

ROOT = Path(__file__).resolve().parent
MODELS_DIR = ROOT / "models"

FEATURE_COLS = [
    "State",
    "District",
    "diet",
    "age",
    "urban",
    "bmi",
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

ENV_COLS = FEATURE_COLS[6:]

# App diet keys → model: veg=0, non-veg=1
DIET_MAP = {"veg": 0, "non-veg": 1}

app = FastAPI(title="Poshan Nutrient Baseline API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model = None
le_state = None
le_district = None
feature_cols: list[str] = FEATURE_COLS
district_env: dict = {"global_defaults": {}, "districts": {}}


def _load_artifacts() -> None:
    global model, le_state, le_district, feature_cols, district_env

    model_path = MODELS_DIR / "nutrient_model.pkl"
    if not model_path.exists():
        return

    model = joblib.load(model_path)
    le_state = joblib.load(MODELS_DIR / "le_state.pkl")
    le_district = joblib.load(MODELS_DIR / "le_district.pkl")

    fc_path = MODELS_DIR / "feature_cols.pkl"
    if fc_path.exists():
        feature_cols = list(joblib.load(fc_path))

    env_path = ROOT / "data" / "district_env.json"
    if env_path.exists():
        district_env = json.loads(env_path.read_text(encoding="utf-8"))


_load_artifacts()


def _env_key(state: str, district: str) -> str:
    return f"{state.strip()}|{district.strip().upper()}"


def _lookup_env(state: str, district: str) -> dict[str, float]:
    districts = district_env.get("districts") or {}
    defaults = district_env.get("global_defaults") or {}
    key = _env_key(state, district)
    if key in districts:
        return districts[key]
    # state-level fallback: average districts in same state
    state_keys = [k for k in districts if k.startswith(f"{state.strip()}|")]
    if state_keys:
        rows = [districts[k] for k in state_keys]
        return {c: float(np.mean([r[c] for r in rows])) for c in ENV_COLS}
    if defaults:
        return defaults
    raise HTTPException(
        status_code=422,
        detail=f"No environment data for {state} / {district}. Run build_district_env.py on your training CSV.",
    )


def _encode_state(state: str) -> int:
    try:
        return int(le_state.transform([state])[0])
    except ValueError as e:
        raise HTTPException(status_code=422, detail=f"Unknown state: {state}") from e


def _encode_district(district: str) -> int:
    try:
        return int(le_district.transform([district.strip().upper()])[0])
    except ValueError as e:
        raise HTTPException(status_code=422, detail=f"Unknown district: {district}") from e


class PredictRequest(BaseModel):
    state: str
    district: str
    diet: str = Field(description="App value: 'veg' or 'non-veg'")
    age: int = Field(ge=13, le=100)
    height_cm: float = Field(gt=0, description="Height in cm")
    weight_kg: float = Field(gt=0, description="Weight in kg")
    urban: bool = Field(description="True = urban, False = rural")


class PredictResponse(BaseModel):
    scores: list[float]
    nutrients: list[str]


@app.get("/health")
def health():
    return {
        "ok": True,
        "model_loaded": model is not None,
        "districts_indexed": len(district_env.get("districts") or {}),
    }


@app.post("/predict", response_model=PredictResponse)
def predict(body: PredictRequest):
    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Model not loaded. Copy nutrient_model.pkl, le_state.pkl, le_district.pkl into backend/models/",
        )

    if body.diet not in DIET_MAP:
        raise HTTPException(status_code=422, detail="diet must be 'veg' or 'non-veg'")

    env = _lookup_env(body.state, body.district)
    bmi = body.weight_kg / ((body.height_cm / 100) ** 2)

    row = {
        "State": _encode_state(body.state),
        "District": _encode_district(body.district),
        "diet": DIET_MAP[body.diet],
        "age": body.age,
        "urban": 1 if body.urban else 0,
        "bmi": round(bmi, 2),
        **env,
    }

    sample = pd.DataFrame([row])[feature_cols]
    result = model.predict(sample)[0]
    result = np.clip(result, 0.0, 0.75)

    nutrients = [
        "Iron",
        "Vit D",
        "Vit B12",
        "Calcium",
        "Zinc",
        "Magnesium",
        "Iodine",
    ]
    return PredictResponse(scores=result.tolist(), nutrients=nutrients)
