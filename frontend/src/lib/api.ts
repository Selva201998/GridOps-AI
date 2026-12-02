const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export interface OverviewData {
  total_observations: number;
  known_anomalies: number;
  detected_anomalies: number;
  anomaly_rate_pct: number;
  avg_system_demand: number;
  avg_total_load: number;
  avg_total_loss: number;
  data_period_start: string;
  data_period_end: string;
  grids: Array<{
    grid_id: string;
    name: string;
    avg_load: number;
    avg_loss: number;
    avg_temp: number;
    loss_ratio_pct: number;
    detected_anomalies: number;
    highest_anomaly_score: number;
    status: string;
  }>;
}

export interface TimeSeriesPoint {
  timestamp: string;
  demand?: number;
  load?: number;
  loss?: number;
  temperature?: number;
  anomaly_score: number;
  is_anomaly: boolean;
  severity: string;
}

export interface ContributingSignal {
  feature: string;
  value: number;
  deviation_score: number;
}

export interface AnomalyItem {
  timestamp: string;
  grid: string;
  anomaly_score: number;
  severity: string;
  detected: boolean;
  known_ground_truth: boolean;
  signals: Record<string, number>;
  contributing_signals?: ContributingSignal[];
}

export interface AnomalyDetail {
  timestamp: string;
  grid: string;
  anomaly_score: number;
  severity: string;
  signals: Record<string, number>;
  historical_averages: Record<string, number>;
  deviations_pct: Record<string, number>;
  contributing_signals?: ContributingSignal[];
  explanation?: string;
}

export interface ModelMetrics {
  isolation_forest: {
    precision: number;
    recall: number;
    f1: number;
    roc_auc: number;
    pr_auc: number;
    confusion_matrix: number[][];
  };
  xgboost: {
    precision: number;
    recall: number;
    f1: number;
    roc_auc: number;
    pr_auc: number;
    confusion_matrix: number[][];
  };
  test_period_start: string;
  test_period_end: string;
  evaluation_note: string;
}

export interface DataQuality {
  rows: number;
  columns: number;
  missing_values_total: number;
  rows_with_missing: number;
  duplicate_timestamps: number;
  known_anomalies: number;
  start_timestamp: string;
  end_timestamp: string;
  feature_ranges: Record<string, { type?: string; min?: number; max?: number; mean?: number; missing_count?: number }>;
}

export interface ChatResponse {
  reply: string;
  tool_calls: Array<{
    tool_name: string;
    arguments: Record<string, unknown>;
    result_summary: string;
  }>;
  gemini_used: boolean;
  disclaimer: string;
}

export async function fetchOverview(): Promise<OverviewData> {
  const res = await fetch(`${API_BASE_URL}/overview`);
  if (!res.ok) throw new Error("Failed fetching grid overview");
  return res.json();
}

export async function fetchTimeSeries(gridId: string = "grid1", metric: string = "load", limit: number = 800): Promise<TimeSeriesPoint[]> {
  const res = await fetch(`${API_BASE_URL}/grid/${gridId}/timeseries?metric=${metric}&limit=${limit}`);
  if (!res.ok) throw new Error("Failed fetching time-series data");
  const data = await res.json();
  return data.data;
}

export async function fetchAnomalies(minSeverity?: string): Promise<AnomalyItem[]> {
  const url = minSeverity ? `${API_BASE_URL}/anomalies?min_severity=${minSeverity}` : `${API_BASE_URL}/anomalies`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed fetching anomalies");
  const data = await res.json();
  return data.anomalies;
}

export async function fetchAnomalyDetails(timestamp: string): Promise<AnomalyDetail> {
  const res = await fetch(`${API_BASE_URL}/anomalies/${encodeURIComponent(timestamp)}`);
  if (!res.ok) throw new Error("Failed fetching anomaly detail");
  return res.json();
}

export async function fetchMetrics(): Promise<ModelMetrics> {
  const res = await fetch(`${API_BASE_URL}/metrics`);
  if (!res.ok) throw new Error("Failed fetching model metrics");
  return res.json();
}

export async function fetchDataQuality(): Promise<DataQuality> {
  const res = await fetch(`${API_BASE_URL}/data-quality`);
  if (!res.ok) throw new Error("Failed fetching data quality report");
  return res.json();
}

export async function sendChatMessage(message: string, contextGrid?: string, contextTimestamp?: string): Promise<ChatResponse> {
  const res = await fetch(`${API_BASE_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, context_grid: contextGrid, context_timestamp: contextTimestamp })
  });
  if (!res.ok) throw new Error("Failed sending chat message");
  return res.json();
}
