# UP Water & Nutrition Backend

## Folder structure
```
backend/
├── data/
│   └── up_water_nutrition_synthetic.csv   # generated synthetic dataset (1500 rows)
├── models/
│   └── nutrient_xgboost_model.pkl         # trained model artifact (joblib dump)
├── scripts/
│   ├── generate_dataset.py                # builds the synthetic dataset
│   └── train_model.py                     # trains + saves the model
└── main.py                                # loads the model, predict_nutrients()
```

## Inputs / Outputs
**Model inputs (9):** `Rainfall_Actual_mm, Rainfall_Normal_mm, Rainfall_Departure_pct, GW_Depth_Pre, GW_Depth_Post, PM2.5, PM10, NO2, SO2`

**Model outputs (7):** `Iron, B12, Vitamin_D, Magnesium, Iodine, Zinc, Calcium`

## IMPORTANT — about the model file included here
This sandbox has no internet access, so `xgboost` couldn't be installed here.
`train_model.py` is written to use `xgboost.XGBRegressor` and will use it
automatically — but it has a fallback to `sklearn.GradientBoostingRegressor`
if xgboost isn't importable, purely so the pipeline doesn't break. **The
`nutrient_xgboost_model.pkl` in this delivery was trained with the sklearn
fallback, not real XGBoost.**

To get an actual XGBoost model, in your own backend just run:
```bash
pip install xgboost
cd backend/scripts
python train_model.py
```
It'll detect xgboost is installed and regenerate `models/nutrient_xgboost_model.pkl`
using real `XGBRegressor` — no code changes needed.

## Regenerating / scaling the dataset
```bash
cd backend/scripts
python generate_dataset.py --n_per_district 100 --output ../data/up_water_nutrition_synthetic.csv
```

## Using the model in your app
```python
from main import predict_nutrients

result = predict_nutrients({
    "Rainfall_Actual_mm": 24.9,
    "Rainfall_Normal_mm": 7.9,
    "Rainfall_Departure_pct": 215,
    "GW_Depth_Pre": 4.65,
    "GW_Depth_Post": 5.52,
    "PM2.5": 32.96,
    "PM10": 56.1,
    "NO2": 2.52,
    "SO2": 1.52,
})
# {'Iron': 136.7, 'B12': 507.3, 'Vitamin_D': 28.5, 'Magnesium': 2.0,
#  'Iodine': 138.8, 'Zinc': 91.4, 'Calcium': 9.1}
```

## Note on the nutrient values
The 7 nutrient targets are **synthetic** — generated from domain-informed
but illustrative formulas (documented at the top of `generate_dataset.py`):
groundwater depletion pulls down Magnesium/Iodine/Zinc/Calcium, rainfall
deficit pulls down Iron, and air pollution pulls down Vitamin D and B12.
These are placeholders to give the model learnable structure. If you have
real correlations/data from your research, swap the formulas in
`generate_synthetic_dataset()` accordingly before you rely on this for
anything beyond a working ML pipeline demo.
