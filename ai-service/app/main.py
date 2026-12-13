from datetime import date, timedelta
from typing import List
from fastapi import FastAPI
from pydantic import BaseModel, Field
import numpy as np

app = FastAPI(title="IntelliStock AI Forecast Service", version="1.0.0")

class Observation(BaseModel):
    date: date
    quantity: int = Field(ge=0)

class ForecastRequest(BaseModel):
    history: List[Observation] = []
    days: int = Field(default=7, ge=1, le=30)

@app.get("/health")
def health():
    return {"status": "UP", "service": "IntelliStock AI"}

@app.post("/forecast")
def forecast(request: ForecastRequest):
    # Build a continuous daily series so days with no recorded sales count as zero.
    today = date.today()
    start = today - timedelta(days=29)
    by_day = {item.date: item.quantity for item in request.history}
    values = np.array([by_day.get(start + timedelta(days=i), 0) for i in range(30)], dtype=float)

    # Explainable baseline: mean of last 7 days with a floor at zero.
    recent = values[-7:]
    prediction = max(0.0, float(np.mean(recent)))
    result = []
    for offset in range(1, request.days + 1):
        result.append({
            "date": (today + timedelta(days=offset)).isoformat(),
            "predictedDemand": round(prediction, 2)
        })
    return {
        "method": "7-day moving average baseline",
        "note": "Baseline forecast; evaluate with real historical data before production use.",
        "historyPoints": int(np.count_nonzero(values)),
        "predictions": result,
        "averageDailyDemand": round(prediction, 2)
    }
