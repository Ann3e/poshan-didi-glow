# Nutrient baseline API (XGBoost)

Serves 7 baseline deficiency scores for the Akinator flow.

## Setup

1. Copy your trained artifacts into **`backend/models/`**:
   - `nutrient_model.pkl`
   - `le_state.pkl`
   - `le_district.pkl`
   - `feature_cols.pkl` (optional)

   See `backend/models/README.md` for the file list.

2. Build district environment lookup from your **training CSV**:

   ```bash
   pip install -r backend/requirements.txt
   python backend/scripts/build_district_env.py path/to/your_file.csv
   ```

3. Run the API:

   ```bash
   cd backend
   uvicorn main:app --reload --port 8000
   ```

4. In the app root, create `.env`:

   ```
   VITE_NUTRIENT_API_URL=http://localhost:8000
   ```

5. Restart `npm run dev` and open `/akinator`.

## Quick check (after pkls are in `models/`)

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Open http://localhost:8000/health — expect `"model_loaded": true`.

Test predict (PowerShell):

```powershell
Invoke-RestMethod -Uri http://localhost:8000/predict -Method POST -ContentType "application/json" -Body '{"state":"Uttar Pradesh","district":"LUCKNOW","diet":"veg","age":26,"height_cm":160,"weight_kg":55,"urban":true}'
```

## Diet encoding (must match retrained model)

| App value   | Model `diet` |
|-------------|--------------|
| `veg`       | 0            |
| `non-veg`   | 1            |

## `POST /predict` body

```json
{
  "state": "Uttar Pradesh",
  "district": "LUCKNOW",
  "diet": "veg",
  "age": 26,
  "height_cm": 160,
  "weight_kg": 55,
  "urban": true
}
```

Response: `{ "scores": [7 floats], "nutrients": [...] }` — scores clipped to 0–0.75.
