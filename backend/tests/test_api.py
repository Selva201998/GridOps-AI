import pytest
from fastapi.testclient import TestClient
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.main import app

client = TestClient(app)

def test_health():
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    assert data["total_observations"] == 4369
    assert data["models_loaded"] is True

def test_overview():
    res = client.get("/api/overview")
    assert res.status_code == 200
    data = res.json()
    assert data["total_observations"] == 4369
    assert data["known_anomalies"] == 35
    assert len(data["grids"]) == 3

def test_timeseries():
    res = client.get("/api/grid/grid1/timeseries?metric=load&limit=50")
    assert res.status_code == 200
    data = res.json()
    assert data["grid_id"] == "grid1"
    assert len(data["data"]) == 50

def test_anomalies():
    res = client.get("/api/anomalies")
    assert res.status_code == 200
    data = res.json()
    assert data["total_anomalies"] > 0
    assert len(data["anomalies"]) > 0
    item = data["anomalies"][0]
    assert "severity_type" in item
    assert item["threshold"] == 0.85

def test_anomaly_details():
    res = client.get("/api/anomalies/2020-05-28T03:00:00")
    assert res.status_code == 200
    data = res.json()
    assert "signals" in data
    assert "anomaly_score" in data
    assert "contributing_signals" in data
    assert "physical cause" in data["explanation"].lower() or "does not establish" in data["explanation"].lower()

def test_metrics():
    res = client.get("/api/metrics")
    assert res.status_code == 200
    data = res.json()
    assert "isolation_forest" in data
    assert "xgboost" in data
    assert data["isolation_forest"]["roc_auc"] > 0.7

def test_data_quality():
    res = client.get("/api/data-quality")
    assert res.status_code == 200
    data = res.json()
    assert data["rows"] == 4369
    assert data["duplicate_timestamps"] == 0

# Test Case 1: Which grid has high number of high severity?
def test_scenario_question_1():
    res = client.post("/api/chat", json={"message": "Which grid has high number of high severity?"})
    assert res.status_code == 200
    reply = res.json()["reply"]
    assert "Grid 1" in reply
    assert "87" in reply
    assert "Grid 2" in reply
    assert "62" in reply

# Test Case 2: Why was Grid 2 flagged?
def test_scenario_question_2():
    res = client.post("/api/chat", json={"message": "Why was Grid 2 flagged?"})
    assert res.status_code == 200
    reply = res.json()["reply"]
    assert "0.85" in reply
    assert "MW" in reply
    assert "physical cause" in reply.lower() or "investigation" in reply.lower()

# Test Case 3: Compare Grid 1 and Grid 3
def test_scenario_question_3():
    res = client.post("/api/chat", json={"message": "Compare Grid 1 and Grid 3"})
    assert res.status_code == 200
    reply = res.json()["reply"]
    assert "412" in reply or "Grid 1" in reply
    assert "14" in reply or "Grid 3" in reply

# Test Case 4: Show model evaluation metrics
def test_scenario_question_4():
    res = client.post("/api/chat", json={"message": "Show model evaluation metrics"})
    assert res.status_code == 200
    reply = res.json()["reply"]
    assert "Isolation Forest" in reply
    assert "ROC-AUC" in reply

# Test Case 5: Is this a safety alarm?
def test_scenario_question_5():
    res = client.post("/api/chat", json={"message": "Is this a safety alarm?"})
    assert res.status_code == 200
    reply = res.json()["reply"]
    assert "No" in reply
    assert "prototype analytical anomaly classification" in reply
    assert "operational safety alarm" in reply
