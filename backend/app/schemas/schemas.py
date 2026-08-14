from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

class HealthResponse(BaseModel):
    status: str
    version: str
    total_observations: int
    data_period_start: str
    data_period_end: str
    models_loaded: bool

class GridSummary(BaseModel):
    grid_id: str
    name: str
    avg_load: float
    avg_loss: float
    avg_temp: float
    loss_ratio_pct: float
    detected_anomalies: int
    highest_anomaly_score: float
    status: str

class OverviewResponse(BaseModel):
    total_observations: int
    known_anomalies: int
    detected_anomalies: int
    anomaly_rate_pct: float
    avg_system_demand: float
    avg_total_load: float
    avg_total_loss: float
    data_period_start: str
    data_period_end: str
    grids: List[GridSummary]

class TimeSeriesPoint(BaseModel):
    timestamp: str
    demand: Optional[float] = None
    load: Optional[float] = None
    loss: Optional[float] = None
    temperature: Optional[float] = None
    anomaly_score: float
    is_anomaly: bool
    severity: str

class TimeSeriesResponse(BaseModel):
    grid_id: str
    metric: str
    count: int
    data: List[TimeSeriesPoint]

class ContributingSignal(BaseModel):
    feature: str
    value: float
    deviation_score: float

class AnomalyItem(BaseModel):
    timestamp: str
    grid: str
    anomaly_score: float
    severity: str
    severity_type: str = "prototype_anomaly_severity"
    threshold: float = 0.85
    detected: bool
    known_ground_truth: bool
    signals: Dict[str, float]
    contributing_signals: List[ContributingSignal] = []

class AnomaliesResponse(BaseModel):
    total_anomalies: int
    filtered_count: int
    anomalies: List[AnomalyItem]

class AnomalyDetailResponse(BaseModel):
    timestamp: str
    grid: str
    anomaly_score: float
    severity: str
    severity_type: str = "prototype_anomaly_severity"
    threshold: float = 0.85
    signals: Dict[str, float]
    historical_averages: Dict[str, float]
    deviations_pct: Dict[str, float]
    contributing_signals: List[ContributingSignal] = []
    explanation: Optional[str] = None

class ModelMetricSet(BaseModel):
    precision: float
    recall: float
    f1: float
    roc_auc: float
    pr_auc: float
    confusion_matrix: List[List[int]]

class ModelMetricsResponse(BaseModel):
    isolation_forest: ModelMetricSet
    xgboost: ModelMetricSet
    test_period_start: str
    test_period_end: str
    evaluation_note: str

class DataQualityResponse(BaseModel):
    rows: int
    columns: int
    missing_values_total: int
    rows_with_missing: int
    duplicate_timestamps: int
    known_anomalies: int
    start_timestamp: str
    end_timestamp: str
    feature_ranges: Dict[str, Any]

class ChatMessage(BaseModel):
    role: str # "user" or "assistant"
    content: str

class ChatRequest(BaseModel):
    message: str
    context_grid: Optional[str] = None
    context_timestamp: Optional[str] = None

class ToolCallLog(BaseModel):
    tool_name: str
    arguments: Dict[str, Any]
    result_summary: str

class ChatResponse(BaseModel):
    reply: str
    tool_calls: List[ToolCallLog] = []
    gemini_used: bool = False
    disclaimer: str = "Prototype AI Assistant interpretation — not an operational grid command."
