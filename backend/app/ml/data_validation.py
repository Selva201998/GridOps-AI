import pandas as pd
import numpy as np

def validate_dataset(df: pd.DataFrame) -> dict:
    """
    Performs data quality checks on the grid time-series dataset.
    Returns a dictionary of data quality metrics.
    """
    total_rows = len(df)
    total_cols = len(df.columns)
    
    # Check timestamp column
    time_col = 'Unnamed: 0' if 'Unnamed: 0' in df.columns else 'timestamp'
    timestamps = pd.to_datetime(df[time_col])
    
    dup_timestamps = int(timestamps.duplicated().sum())
    min_time = str(timestamps.min())
    max_time = str(timestamps.max())
    
    # Missing values
    missing_by_col = df.isnull().sum().to_dict()
    total_missing = int(df.isnull().sum().sum())
    rows_with_missing = int(df.isnull().any(axis=1).sum())
    
    # Check infinite values
    numeric_cols = df.select_dtypes(include=[np.number]).columns
    inf_count = int(np.isinf(df[numeric_cols]).sum().sum())
    
    # Ground truth anomalies
    has_target = 'has incorrect data' in df.columns
    known_anomalies = int(df['has incorrect data'].sum()) if has_target else 0
    normal_count = int((~df['has incorrect data']).sum()) if has_target else total_rows
    
    # Feature range summaries
    feature_ranges = {}
    for col in numeric_cols:
        feature_ranges[col] = {
            "min": float(df[col].min()),
            "max": float(df[col].max()),
            "mean": float(df[col].mean()),
            "std": float(df[col].std()) if not np.isnan(df[col].std()) else 0.0,
            "missing": int(df[col].isnull().sum())
        }
        
    return {
        "rows": total_rows,
        "columns": total_cols,
        "missing_values_total": total_missing,
        "rows_with_missing": rows_with_missing,
        "duplicate_timestamps": dup_timestamps,
        "infinite_values": inf_count,
        "start_timestamp": min_time,
        "end_timestamp": max_time,
        "known_anomalies": known_anomalies,
        "normal_records": normal_count,
        "anomaly_rate_percent": round((known_anomalies / total_rows) * 100, 2) if total_rows > 0 else 0.0,
        "feature_ranges": feature_ranges,
        "missing_by_column": {k: int(v) for k, v in missing_by_col.items() if v > 0}
    }
