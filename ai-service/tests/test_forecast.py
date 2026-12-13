from fastapi.testclient import TestClient
from app.main import app
client = TestClient(app)

def test_health():
    assert client.get("/health").json()["status"] == "UP"

def test_forecast_returns_requested_days():
    response = client.post("/forecast", json={"history": [], "days": 5})
    assert response.status_code == 200
    data = response.json()
    assert len(data["predictions"]) == 5
    assert data["method"] == "7-day moving average baseline"

def test_rejects_invalid_days():
    response = client.post("/forecast", json={"history": [], "days": 90})
    assert response.status_code == 422
