from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="MediFlow ML Service")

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
    return {"status": "running", "service": "MediFlow ML"}

@app.post("/predict-discharge")
def predict_discharge(data: PatientData):
    score = 50

    if data.age > 65:
        score -= 20
    elif data.age < 40:
        score += 15

    if data.expectedStay <= 3:
        score += 20
    elif data.expectedStay >= 10:
        score -= 15

    diagnosis = data.diagnosis.lower()

    if any(x in diagnosis for x in ["cardiac", "stroke", "pneumonia"]):
        score -= 20
    elif any(x in diagnosis for x in ["fever", "asthma", "fracture"]):
        score += 10

    probability = max(5, min(95, score))
    days_remaining = max(1, int(data.expectedStay * (100 - probability) / 100))

    return {
        "dischargeProbability": probability,
        "predictedDaysRemaining": days_remaining,
    }

@app.post("/forecast-occupancy")
def forecast_occupancy(data: ForecastData):
    current = 0 if data.totalBeds == 0 else (data.occupiedBeds / data.totalBeds) * 100

    pressure = (
        data.activePatients * 0.8
        - data.dischargePendingBeds * 1.5
        + data.cleaningRequiredBeds * 1.2
    )

    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    forecast = []

    for i, day in enumerate(days):
        trend = (pressure / max(data.totalBeds, 1)) * (i + 1)
        occupancy = max(0, min(100, current + trend))
        forecast.append({"day": day, "occupancy": round(occupancy, 2)})

    return {"forecast": forecast}