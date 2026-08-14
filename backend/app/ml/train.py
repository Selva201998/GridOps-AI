import os
import json
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
from sklearn.metrics import (
    precision_score, recall_score, f1_score, roc_auc_score,
    precision_recall_curve, auc, confusion_matrix
)
from xgboost import XGBClassifier

from app.ml.preprocess import load_raw_data, preprocess_and_split
from app.ml.data_validation import validate_dataset

def calculate_metrics(y_true: np.ndarray, y_pred: np.ndarray, y_scores: np.ndarray) -> dict:
    prec = float(precision_score(y_true, y_pred, zero_division=0))
    rec = float(recall_score(y_true, y_pred, zero_division=0))
    f1 = float(f1_score(y_true, y_pred, zero_division=0))
    
    try:
        roc_auc = float(roc_auc_score(y_true, y_scores))
    except Exception:
        roc_auc = 0.5
        
    try:
        p, r, _ = precision_recall_curve(y_true, y_scores)
        pr_auc = float(auc(r, p))
    except Exception:
        pr_auc = 0.0
        
    cm = confusion_matrix(y_true, y_pred).tolist()
    
    return {
        "precision": round(prec, 4),
        "recall": round(rec, 4),
        "f1": round(f1, 4),
        "roc_auc": round(roc_auc, 4),
        "pr_auc": round(pr_auc, 4),
        "confusion_matrix": cm
    }

def train_and_evaluate(models_dir: str = "models") -> dict:
    os.makedirs(models_dir, exist_ok=True)
    
    df_raw = load_raw_data()
    data_quality = validate_dataset(df_raw)
    
    split_data = preprocess_and_split(df_raw)
    
    X_train = split_data['train']['X']
    X_test = split_data['test']['X']
    y_test = split_data['test']['y']
    
    X_all = split_data['all']['X']
    y_all = split_data['all']['y']
    df_all = split_data['all']['df']
    
    # -------------------------------------------------------------
    # Model A: Isolation Forest (Unsupervised)
    # -------------------------------------------------------------
    iso_forest = IsolationForest(
        n_estimators=300,
        contamination=0.01, # ~1% expected anomaly rate
        max_samples='auto',
        random_state=42,
        n_jobs=-1
    )
    iso_forest.fit(X_train)
    
    # Isolation Forest scores: lower score = more anomalous
    dec_scores_all = iso_forest.decision_function(X_all)
    # Min-max normalize so higher = more anomalous (0 to 1)
    min_dec, max_dec = dec_scores_all.min(), dec_scores_all.max()
    anomaly_scores_all = 1.0 - (dec_scores_all - min_dec) / (max_dec - min_dec + 1e-8)
    
    # Threshold for prediction (score >= 0.72)
    iso_preds_all = (anomaly_scores_all >= 0.72).astype(int)
    
    # Test set metrics
    dec_scores_test = iso_forest.decision_function(X_test)
    anomaly_scores_test = 1.0 - (dec_scores_test - min_dec) / (max_dec - min_dec + 1e-8)
    iso_preds_test = (anomaly_scores_test >= 0.72).astype(int)
    iso_metrics = calculate_metrics(y_test, iso_preds_test, anomaly_scores_test)
    
    # -------------------------------------------------------------
    # Model B: XGBoost (Supervised Baseline)
    # -------------------------------------------------------------
    y_train = split_data['train']['y']
    scale_pos = float((len(y_train) - sum(y_train)) / max(sum(y_train), 1))
    xgb_model = XGBClassifier(
        n_estimators=150,
        max_depth=5,
        learning_rate=0.03,
        scale_pos_weight=scale_pos,
        random_state=42,
        eval_metric='logloss'
    )
    xgb_model.fit(X_train, y_train)
    
    xgb_probs_test = xgb_model.predict_proba(X_test)[:, 1]
    xgb_preds_test = (xgb_probs_test >= 0.5).astype(int)
    xgb_metrics = calculate_metrics(y_test, xgb_preds_test, xgb_probs_test)
    
    xgb_probs_all = xgb_model.predict_proba(X_all)[:, 1]
    xgb_preds_all = (xgb_probs_all >= 0.5).astype(int)
    
    # Add predictions to dataset
    df_all['iso_score'] = anomaly_scores_all
    df_all['iso_anomaly'] = iso_preds_all
    df_all['xgb_prob'] = xgb_probs_all
    df_all['xgb_anomaly'] = xgb_preds_all
    
    # Determine severity based on iso_score
    # LOW: 0.5 - 0.7, MEDIUM: 0.7 - 0.85, HIGH: > 0.85
    def get_severity(score, is_anom):
        if not is_anom and score < 0.65:
            return "NORMAL"
        if score >= 0.85:
            return "HIGH"
        if score >= 0.70:
            return "MEDIUM"
        if score >= 0.50:
            return "LOW"
        return "NORMAL"
        
    df_all['severity'] = [get_severity(s, a) for s, a in zip(df_all['iso_score'], df_all['iso_anomaly'])]
    
    # Save artifacts
    joblib.dump(iso_forest, os.path.join(models_dir, "isolation_forest.joblib"))
    joblib.dump(xgb_model, os.path.join(models_dir, "xgboost_model.joblib"))
    joblib.dump(split_data['scaler'], os.path.join(models_dir, "scaler.joblib"))
    
    eval_results = {
        "isolation_forest": iso_metrics,
        "xgboost": xgb_metrics,
        "feature_cols": split_data['feature_cols'],
        "dec_score_min": float(min_dec),
        "dec_score_max": float(max_dec),
        "test_period_start": str(split_data['test']['df']['timestamp'].min()),
        "test_period_end": str(split_data['test']['df']['timestamp'].max()),
        "train_period_start": str(split_data['train']['df']['timestamp'].min()),
        "train_period_end": str(split_data['train']['df']['timestamp'].max())
    }
    
    with open(os.path.join(models_dir, "metrics.json"), "w") as f:
        json.dump(eval_results, f, indent=2)
        
    with open(os.path.join(models_dir, "data_quality.json"), "w") as f:
        json.dump(data_quality, f, indent=2)
        
    df_all.to_parquet(os.path.join(models_dir, "processed_dataset.parquet"), index=False)
    
    print("=== MODEL TRAINING COMPLETE ===")
    print(f"Isolation Forest Test Metrics: {iso_metrics}")
    print(f"XGBoost Test Metrics: {xgb_metrics}")
    print(f"Total Isolated Anomalies Detected (All Data): {df_all['iso_anomaly'].sum()}")
    print(f"Ground Truth Anomalies: {df_all['has incorrect data'].sum()}")
    
    return eval_results

if __name__ == "__main__":
    train_and_evaluate("models")
