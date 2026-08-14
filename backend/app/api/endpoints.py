from fastapi import APIRouter, HTTPException, Query
from typing import Optional, List

from app.schemas.schemas import (
    HealthResponse, OverviewResponse, TimeSeriesResponse,
    AnomaliesResponse, AnomalyDetailResponse, ModelMetricsResponse,
    DataQualityResponse, ChatRequest, ChatResponse
)
from app.tools import grid_tools
from app.services.gemini_service import process_chat_message

router = APIRouter()

@router.get("/health", response_model=HealthResponse)
def health_check():
    overview = grid_tools.get_grid_overview()
    return HealthResponse(
        status="healthy",
        version="1.0.0",
        total_observations=overview["total_observations"],
        data_period_start=overview["data_period_start"],
        data_period_end=overview["data_period_end"],
        models_loaded=True
    )

@router.get("/overview", response_model=OverviewResponse)
def get_overview():
    return grid_tools.get_grid_overview()

@router.get("/grid/{grid_id}/timeseries", response_model=TimeSeriesResponse)
def get_grid_timeseries(
    grid_id: str,
    metric: str = Query("load", description="Metric to retrieve: load, loss, temp, demand"),
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    limit: int = Query(1000, ge=1, le=5000)
):
    return grid_tools.get_grid_timeseries(grid_id, metric, start_date, end_date, limit)

@router.get("/anomalies", response_model=AnomaliesResponse)
def get_anomalies(
    grid_id: Optional[str] = Query(None),
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    min_severity: Optional[str] = Query(None)
):
    return grid_tools.get_anomalies(grid_id, start_date, end_date, min_severity)

@router.get("/anomalies/{timestamp:path}", response_model=AnomalyDetailResponse)
def get_anomaly_details(timestamp: str, grid_id: Optional[str] = Query(None)):
    res = grid_tools.get_anomaly_details(timestamp, grid_id)
    if "error" in res:
        raise HTTPException(status_code=404, detail=res["error"])
    return res

@router.get("/metrics", response_model=ModelMetricsResponse)
def get_model_metrics():
    return grid_tools.get_model_metrics()

@router.get("/data-quality", response_model=DataQualityResponse)
def get_data_quality():
    return grid_tools.load_data_quality_data()

@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    res = await process_chat_message(
        user_message=request.message,
        context_grid=request.context_grid,
        context_timestamp=request.context_timestamp
    )
    return ChatResponse(
        reply=res["reply"],
        tool_calls=res.get("tool_calls", []),
        gemini_used=res.get("gemini_used", False),
        disclaimer=res.get("disclaimer", "Prototype AI Assistant interpretation — not an operational grid command.")
    )
