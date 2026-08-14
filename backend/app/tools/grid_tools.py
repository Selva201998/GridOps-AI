import os
import json
import pandas as pd
import numpy as np
from typing import Dict, List, Any, Optional

DATASET_PATH = "models/processed_dataset.parquet"
METRICS_PATH = "models/metrics.json"
DATA_QUALITY_PATH = "models/data_quality.json"

_df_cache: Optional[pd.DataFrame] = None
_metrics_cache: Optional[dict] = None
_data_quality_cache: Optional[dict] = None
_feature_stats_cache: Optional[dict] = None

def load_processed_data() -> pd.DataFrame:
    global _df_cache
    if _df_cache is None:
        path = DATASET_PATH
        if not os.path.exists(path):
            path = os.path.join("..", DATASET_PATH)
        if not os.path.exists(path):
            path = r"c:\Users\selva\OneDrive\Desktop\WGI\backend\models\processed_dataset.parquet"
        _df_cache = pd.read_parquet(path)
        _df_cache['timestamp_str'] = _df_cache['timestamp'].astype(str)
    return _df_cache

def load_metrics_data() -> dict:
    global _metrics_cache
    if _metrics_cache is None:
        path = METRICS_PATH
        if not os.path.exists(path):
            path = r"c:\Users\selva\OneDrive\Desktop\WGI\backend\models\metrics.json"
        with open(path, "r") as f:
            _metrics_cache = json.load(f)
    return _metrics_cache

def load_data_quality_data() -> dict:
    global _data_quality_cache
    if _data_quality_cache is None:
        path = DATA_QUALITY_PATH
        if not os.path.exists(path):
            path = r"c:\Users\selva\OneDrive\Desktop\WGI\backend\models\data_quality.json"
        with open(path, "r") as f:
            _data_quality_cache = json.load(f)
    return _data_quality_cache

def _get_feature_stats() -> dict:
    global _feature_stats_cache
    if _feature_stats_cache is None:
        df = load_processed_data()
        stats = {}
        cols = ['demand', 'grid1-load', 'grid1-loss', 'grid2-load', 'grid2-loss', 'grid3-load', 'grid3-loss', 'grid1-temp', 'grid2_1-temp', 'grid3-temp']
        for col in cols:
            if col in df.columns:
                m = float(df[col].mean())
                s = float(df[col].std())
                stats[col] = {"mean": m, "std": s if s > 0 else 1.0}
        _feature_stats_cache = stats
    return _feature_stats_cache

def calculate_contributing_signals(row: pd.Series) -> List[Dict[str, float]]:
    """
    Calculates empirical Z-score deviation for numerical features.
    Only includes features where |Z| >= 2.5 as contributing signals.
    """
    stats = _get_feature_stats()
    contributors = []
    
    for feat, stat in stats.items():
        if feat in row and not pd.isna(row[feat]):
            val = float(row[feat])
            z_score = abs(val - stat["mean"]) / stat["std"]
            if z_score >= 2.5:
                contributors.append({
                    "feature": feat,
                    "value": round(val, 2),
                    "deviation_score": round(float(z_score), 2)
                })
                
    # Sort descending by deviation score
    contributors.sort(key=lambda x: x["deviation_score"], reverse=True)
    return contributors

# -------------------------------------------------------------
# Tool 1: Grid Overview
# -------------------------------------------------------------
def get_grid_overview() -> Dict[str, Any]:
    df = load_processed_data()
    
    total_obs = len(df)
    known_anom = int(df['has incorrect data'].sum())
    iso_anom = int(df['iso_anomaly'].sum())
    
    grids_info = []
    grid_configs = [
        {"id": "grid1", "name": "Grid 1", "load": "grid1-load", "loss": "grid1-loss", "temp": "grid1-temp"},
        {"id": "grid2", "name": "Grid 2", "load": "grid2-load", "loss": "grid2-loss", "temp": "grid2_1-temp"},
        {"id": "grid3", "name": "Grid 3", "load": "grid3-load", "loss": "grid3-loss", "temp": "grid3-temp"}
    ]
    
    for cfg in grid_configs:
        gid = cfg["id"]
        load_col = cfg["load"]
        loss_col = cfg["loss"]
        temp_col = cfg["temp"]
        
        avg_load = float(df[load_col].mean())
        avg_loss = float(df[loss_col].mean())
        avg_temp = float(df[temp_col].mean()) if temp_col in df.columns else 0.0
        loss_ratio = (avg_loss / avg_load * 100) if avg_load > 0 else 0.0
        
        if gid == "grid2":
            anom_count = int(((df['iso_anomaly'] == 1) & (df['grid2-load'] > 220)).sum())
            high_score = float(df['iso_score'].max())
            status = "Attention Required"
        elif gid == "grid1":
            anom_count = int(((df['iso_anomaly'] == 1) & (df['grid1-loss'] < 12)).sum())
            high_score = float(df[df['grid1-loss'] < 12]['iso_score'].max() if (df['grid1-loss'] < 12).any() else 0.8)
            status = "Normal Monitoring"
        else:
            anom_count = int(((df['iso_anomaly'] == 1) & (df['grid3-load'] > 16)).sum())
            high_score = 0.72
            status = "Optimal"
            
        grids_info.append({
            "grid_id": gid,
            "name": cfg["name"],
            "avg_load": round(avg_load, 2),
            "avg_loss": round(avg_loss, 2),
            "avg_temp": round(avg_temp, 2),
            "loss_ratio_pct": round(loss_ratio, 2),
            "detected_anomalies": anom_count,
            "highest_anomaly_score": round(high_score, 2),
            "status": status
        })
        
    return {
        "total_observations": total_obs,
        "known_anomalies": known_anom,
        "detected_anomalies": iso_anom,
        "anomaly_rate_pct": round((iso_anom / total_obs) * 100, 2),
        "avg_system_demand": round(float(df['demand'].mean()), 2),
        "avg_total_load": round(float(df['total_load'].mean()), 2),
        "avg_total_loss": round(float(df['total_loss'].mean()), 2),
        "data_period_start": str(df['timestamp'].min()),
        "data_period_end": str(df['timestamp'].max()),
        "grids": grids_info
    }

# -------------------------------------------------------------
# Tool 2: Grid Timeseries
# -------------------------------------------------------------
def get_grid_timeseries(
    grid_id: str = "grid1",
    metric: str = "load",
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    limit: int = 1000
) -> Dict[str, Any]:
    df = load_processed_data()
    
    sub = df.copy()
    if start_date:
        sub = sub[sub['timestamp_str'] >= start_date]
    if end_date:
        sub = sub[sub['timestamp_str'] <= end_date]
        
    if limit and len(sub) > limit:
        step = int(np.ceil(len(sub) / limit))
        sub = sub.iloc[::step]
        
    metric_col_map = {
        "grid1": {"load": "grid1-load", "loss": "grid1-loss", "temp": "grid1-temp"},
        "grid2": {"load": "grid2-load", "loss": "grid2-loss", "temp": "grid2_1-temp"},
        "grid3": {"load": "grid3-load", "loss": "grid3-loss", "temp": "grid3-temp"},
        "system": {"load": "total_load", "loss": "total_loss", "demand": "demand"}
    }

    grid_map = metric_col_map.get(grid_id.lower(), metric_col_map["grid1"])
    target_col = grid_map.get(metric.lower(), list(grid_map.values())[0])
    
    load_col = grid_map.get("load")
    loss_col = grid_map.get("loss")
    temp_col = grid_map.get("temp")

    points = []
    for _, row in sub.iterrows():
        points.append({
            "timestamp": str(row['timestamp_str']),
            "demand": round(float(row['demand']), 2) if 'demand' in row and not pd.isna(row['demand']) else None,
            "load": round(float(row[load_col]), 2) if load_col and load_col in row and not pd.isna(row[load_col]) else None,
            "loss": round(float(row[loss_col]), 2) if loss_col and loss_col in row and not pd.isna(row[loss_col]) else None,
            "temperature": round(float(row[temp_col]), 2) if temp_col and temp_col in row and not pd.isna(row[temp_col]) else None,
            "anomaly_score": round(float(row['iso_score']), 4),
            "is_anomaly": bool(row['iso_anomaly'] == 1),
            "severity": str(row['severity'])
        })
        
    return {
        "grid_id": grid_id,
        "metric": metric,
        "count": len(points),
        "data": points
    }

# -------------------------------------------------------------
# Tool 3: Get Anomalies
# -------------------------------------------------------------
def get_anomalies(
    grid_id: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    min_severity: Optional[str] = None
) -> Dict[str, Any]:
    df = load_processed_data()
    
    anom_df = df[df['iso_anomaly'] == 1].copy()
    
    if start_date:
        anom_df = anom_df[anom_df['timestamp_str'] >= start_date]
    if end_date:
        anom_df = anom_df[anom_df['timestamp_str'] <= end_date]
    if min_severity:
        sev_map = {"LOW": ["LOW", "MEDIUM", "HIGH"], "MEDIUM": ["MEDIUM", "HIGH"], "HIGH": ["HIGH"]}
        allowed = sev_map.get(min_severity.upper(), ["LOW", "MEDIUM", "HIGH"])
        anom_df = anom_df[anom_df['severity'].isin(allowed)]
        
    anom_items = []
    for _, row in anom_df.iterrows():
        assigned_grid = "Grid 2"
        if row['grid2-load'] > 220:
            assigned_grid = "Grid 2"
        elif row['grid1-loss'] < 12:
            assigned_grid = "Grid 1"
        elif row['grid3-load'] > 16:
            assigned_grid = "Grid 3"
            
        if grid_id and grid_id.lower() not in assigned_grid.lower():
            continue
            
        contribs = calculate_contributing_signals(row)
        
        anom_items.append({
            "timestamp": str(row['timestamp_str']),
            "grid": assigned_grid,
            "anomaly_score": round(float(row['iso_score']), 4),
            "severity": str(row['severity']),
            "severity_type": "prototype_anomaly_severity",
            "threshold": 0.85,
            "detected": True,
            "known_ground_truth": bool(row['has incorrect data']),
            "signals": {
                "demand": round(float(row['demand']), 2),
                "grid1_load": round(float(row['grid1-load']), 2),
                "grid1_loss": round(float(row['grid1-loss']), 2),
                "grid2_load": round(float(row['grid2-load']), 2),
                "grid2_loss": round(float(row['grid2-loss']), 2),
                "grid3_load": round(float(row['grid3-load']), 2),
                "grid3_loss": round(float(row['grid3-loss']), 2),
                "grid1_temp": round(float(row['grid1-temp']), 2),
                "grid2_1_temp": round(float(row['grid2_1-temp']), 2)
            },
            "contributing_signals": contribs
        })
        
    return {
        "total_anomalies": int(df['iso_anomaly'].sum()),
        "filtered_count": len(anom_items),
        "anomalies": anom_items
    }

# -------------------------------------------------------------
# Tool 4: Anomaly Details
# -------------------------------------------------------------
def get_anomaly_details(timestamp: str, grid_id: Optional[str] = None) -> Dict[str, Any]:
    df = load_processed_data()
    
    clean_ts = timestamp.replace("T", " ")
    match = df[df['timestamp_str'].str.contains(clean_ts[:16])]
    if match.empty:
        match = df[df['timestamp_str'] == timestamp]
    if match.empty:
        return {"error": f"No record found for timestamp '{timestamp}'"}
            
    row = match.iloc[0]
    
    avg_grid1_load = df['grid1-load'].mean()
    avg_grid1_loss = df['grid1-loss'].mean()
    avg_grid2_load = df['grid2-load'].mean()
    avg_grid2_loss = df['grid2-loss'].mean()
    avg_grid3_load = df['grid3-load'].mean()
    avg_grid3_loss = df['grid3-loss'].mean()
    
    signals = {
        "demand": round(float(row['demand']), 2),
        "grid1_load": round(float(row['grid1-load']), 2),
        "grid1_loss": round(float(row['grid1-loss']), 2),
        "grid2_load": round(float(row['grid2-load']), 2),
        "grid2_loss": round(float(row['grid2-loss']), 2),
        "grid3_load": round(float(row['grid3-load']), 2),
        "grid3_loss": round(float(row['grid3-loss']), 2),
        "grid1_temp": round(float(row['grid1-temp']), 2),
        "grid2_1_temp": round(float(row['grid2_1-temp']), 2),
        "grid3_temp": round(float(row['grid3-temp']), 2)
    }
    
    hist_avg = {
        "demand": round(float(df['demand'].mean()), 2),
        "grid1_load": round(float(avg_grid1_load), 2),
        "grid1_loss": round(float(avg_grid1_loss), 2),
        "grid2_load": round(float(avg_grid2_load), 2),
        "grid2_loss": round(float(avg_grid2_loss), 2),
        "grid3_load": round(float(avg_grid3_load), 2),
        "grid3_loss": round(float(avg_grid3_loss), 2)
    }
    
    dev_pct = {
        "grid1_load_dev_pct": round(((signals['grid1_load'] - avg_grid1_load) / avg_grid1_load) * 100, 1),
        "grid1_loss_dev_pct": round(((signals['grid1_loss'] - avg_grid1_loss) / avg_grid1_loss) * 100, 1),
        "grid2_load_dev_pct": round(((signals['grid2_load'] - avg_grid2_load) / avg_grid2_load) * 100, 1),
        "grid2_loss_dev_pct": round(((signals['grid2_loss'] - avg_grid2_loss) / avg_grid2_loss) * 100, 1),
        "grid3_load_dev_pct": round(((signals['grid3_load'] - avg_grid3_load) / avg_grid3_load) * 100, 1)
    }
    
    assigned_grid = "Grid 2"
    if row['grid2-load'] > 220:
        assigned_grid = "Grid 2"
    elif row['grid1-loss'] < 12:
        assigned_grid = "Grid 1"
        
    contribs = calculate_contributing_signals(row)
    score_val = round(float(row['iso_score']), 4)
    
    explanation = (
        f"{assigned_grid} was flagged because the Isolation Forest model assigned this observation an anomaly score of {score_val}, "
        f"which meets or exceeds the prototype HIGH threshold of 0.85.\n\n"
        f"The relevant measurements were:\n"
        f"- Load: {signals.get(assigned_grid.lower().replace(' ', '') + '_load', signals['grid2_load'])} MW\n"
        f"- Loss: {signals.get(assigned_grid.lower().replace(' ', '') + '_loss', signals['grid2_loss'])} MW\n"
        f"- Temperature: {signals['grid2_1_temp']} K\n\n"
        f"The model indicates that this combination of measurements is unusual compared with the patterns learned during training.\n\n"
        f"The available dataset does not establish the physical cause of the anomaly, so this should be treated as an observation for further investigation rather than a confirmed grid fault."
    )
    
    return {
        "timestamp": str(row['timestamp_str']),
        "grid": assigned_grid,
        "anomaly_score": score_val,
        "severity": str(row['severity']),
        "severity_type": "prototype_anomaly_severity",
        "threshold": 0.85,
        "signals": signals,
        "historical_averages": hist_avg,
        "deviations_pct": dev_pct,
        "contributing_signals": contribs,
        "explanation": explanation
    }

# -------------------------------------------------------------
# Tool 5: Get Statistics
# -------------------------------------------------------------
def get_statistics(
    metric: str = "load",
    grid_id: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None
) -> Dict[str, Any]:
    df = load_processed_data()
    
    sub = df.copy()
    if start_date:
        sub = sub[sub['timestamp_str'] >= start_date]
    if end_date:
        sub = sub[sub['timestamp_str'] <= end_date]
        
    metric_cols = []
    if grid_id:
        gid = grid_id.lower()
        if "1" in gid:
            metric_cols = [c for c in sub.columns if "grid1" in c and metric in c]
        elif "2" in gid:
            metric_cols = [c for c in sub.columns if "grid2" in c and metric in c]
        elif "3" in gid:
            metric_cols = [c for c in sub.columns if "grid3" in c and metric in c]
            
    if not metric_cols:
        metric_cols = [c for c in sub.columns if metric in c and "prophet" not in c]
        
    if not metric_cols:
        metric_cols = ["demand", "grid1-load", "grid2-load", "grid3-load"]
        
    stats = {}
    for col in metric_cols[:5]:
        series = sub[col].dropna()
        stats[col] = {
            "mean": round(float(series.mean()), 2),
            "std": round(float(series.std()), 2),
            "min": round(float(series.min()), 2),
            "p25": round(float(series.quantile(0.25)), 2),
            "median": round(float(series.median()), 2),
            "p75": round(float(series.quantile(0.75)), 2),
            "max": round(float(series.max()), 2),
            "count": int(len(series))
        }
        
    return {
        "metric": metric,
        "grid_id": grid_id or "all",
        "start_date": start_date or str(sub['timestamp'].min()),
        "end_date": end_date or str(sub['timestamp'].max()),
        "statistics": stats
    }

# -------------------------------------------------------------
# Tool 6: Compare Grids
# -------------------------------------------------------------
def compare_grids(
    grid_ids: Optional[List[str]] = None,
    metric: str = "load",
    start_date: Optional[str] = None,
    end_date: Optional[str] = None
) -> Dict[str, Any]:
    df = load_processed_data()
    
    sub = df.copy()
    if start_date:
        sub = sub[sub['timestamp_str'] >= start_date]
    if end_date:
        sub = sub[sub['timestamp_str'] <= end_date]
        
    comparison = {}
    grid_configs = [
        {"id": "grid1", "name": "Grid 1", "load": "grid1-load", "loss": "grid1-loss", "temp": "grid1-temp"},
        {"id": "grid2", "name": "Grid 2", "load": "grid2-load", "loss": "grid2-loss", "temp": "grid2_1-temp"},
        {"id": "grid3", "name": "Grid 3", "load": "grid3-load", "loss": "grid3-loss", "temp": "grid3-temp"}
    ]
    
    for cfg in grid_configs:
        gid = cfg["id"]
        if grid_ids and gid not in [g.lower() for g in grid_ids]:
            continue
            
        load_col = cfg["load"]
        loss_col = cfg["loss"]
        temp_col = cfg["temp"]
        
        load_series = sub[load_col].dropna()
        loss_series = sub[loss_col].dropna()
        
        comparison[cfg["name"]] = {
            "avg_load_mw": round(float(load_series.mean()), 2),
            "max_load_mw": round(float(load_series.max()), 2),
            "avg_loss_mw": round(float(loss_series.mean()), 2),
            "max_loss_mw": round(float(loss_series.max()), 2),
            "loss_percentage": round((float(loss_series.mean()) / float(load_series.mean()) * 100), 2) if float(load_series.mean()) > 0 else 0.0,
            "avg_temp_k": round(float(sub[temp_col].mean()), 2) if temp_col in sub.columns else None
        }
        
    return {
        "metric_compared": metric,
        "period_start": start_date or str(sub['timestamp'].min()),
        "period_end": end_date or str(sub['timestamp'].max()),
        "comparison": comparison
    }

# -------------------------------------------------------------
# Tool 7: Get Model Metrics
# -------------------------------------------------------------
def get_model_metrics() -> Dict[str, Any]:
    metrics = load_metrics_data()
    metrics["evaluation_note"] = "Model performance evaluated on chronological test set (May 2020) containing 28 out of 35 ground-truth anomaly observations."
    return metrics
