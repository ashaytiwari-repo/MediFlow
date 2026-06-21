from fastapi import FastAPI
from pydantic import BaseModel
import pandas as pd
import joblib
import os
from transformers import pipeline

app = FastAPI(title="MediFlow ML Service")

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DAYS_MODEL_PATH = os.path.join(BASE_DIR, "models", "days_remaining_model.pkl")
DISCHARGE_MODEL_PATH = os.path.join(
    BASE_DIR,
    "models",
    "discharge_probability_model.pkl"
)

print("Looking for:", DAYS_MODEL_PATH)
print("Looking for:", DISCHARGE_MODEL_PATH)

days_model = None
discharge_model = None

if os.path.exists(DAYS_MODEL_PATH) and os.path.exists(DISCHARGE_MODEL_PATH):
    days_model = joblib.load(DAYS_MODEL_PATH)
    discharge_model = joblib.load(DISCHARGE_MODEL_PATH)
    print("ML models loaded successfully")
else:
    print("ML models not found. Run train_model.py first.")



class PatientData(BaseModel):
    age: int
    gender: str
    diagnosis: str
    expectedStay: int

class ForecastData(BaseModel):
    totalBeds: int
    occupiedBeds: int
    dischargePendingBeds: int
    cleaningRequiredBeds: int
    activePatients: int

@app.get("/")
def health():
    return {
        "status": "running",
        "service": "MediFlow ML",
        "modelsLoaded": days_model is not None and discharge_model is not None,
    }


@app.post("/predict-discharge")
def predict_discharge(data: PatientData):
    if days_model is None or discharge_model is None:
        return {
            "error": "Models not loaded. Run train_model.py first."
        }

    input_df = pd.DataFrame([{
        "age": data.age,
        "gender": data.gender,
        "diagnosis": data.diagnosis,
        "expected_stay": data.expectedStay,
    }])

    predicted_days = days_model.predict(input_df)[0]

    probability = discharge_model.predict_proba(input_df)[0][1] * 100

    return {
        "dischargeProbability": round(float(probability), 2),
        "predictedDaysRemaining": max(0, round(float(predicted_days), 1)),
    }


@app.post("/forecast-occupancy")
def forecast_occupancy(data: ForecastData):
    if data.totalBeds == 0:
        current_occupancy = 0
    else:
        current_occupancy = (data.occupiedBeds / data.totalBeds) * 100

    pressure_score = (
        data.activePatients * 0.8
        - data.dischargePendingBeds * 1.5
        + data.cleaningRequiredBeds * 1.2
    )

    forecast = []
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

    for i, day in enumerate(days):
        trend = (pressure_score / max(data.totalBeds, 1)) * (i + 1)
        predicted_occupancy = current_occupancy + trend

        predicted_occupancy = max(0, min(100, predicted_occupancy))

        forecast.append({
            "day": day,
            "occupancy": round(predicted_occupancy, 2)
        })

    return {"forecast": forecast}