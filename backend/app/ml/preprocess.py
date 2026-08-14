import os
import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler
from typing import Tuple, List, Dict

RAW_OPERATIONAL_FEATURES = [
    'demand',
    'grid1-load', 'grid1-loss', 'grid1-temp',
    'grid2-load', 'grid2-loss', 'grid2_1-temp', 'grid2_2-temp',
    'grid3-load', 'grid3-loss', 'grid3-temp',
    'holiday'
]

CYCLICAL_FEATURES = [
    'hour_x', 'hour_y',
    'weekday_x', 'weekday_y',
    'month_x', 'month_y',
    'season_x', 'season_y'
]

def load_raw_data(data_path: str = None) -> pd.DataFrame:
    if data_path is None:
        possible_paths = [
            r"c:\Users\selva\OneDrive\Desktop\WGI\test.csv\test.csv",
            r"c:\Users\selva\OneDrive\Desktop\WGI\test.csv",
            "data/test.csv"
        ]
        for p in possible_paths:
            if os.path.exists(p) and os.path.isfile(p):
                data_path = p
                break
        if data_path is None:
            # Check directory
            if os.path.isdir(r"c:\Users\selva\OneDrive\Desktop\WGI\test.csv"):
                data_path = os.path.join(r"c:\Users\selva\OneDrive\Desktop\WGI\test.csv", "test.csv")

    if not os.path.exists(data_path):
        raise FileNotFoundError(f"Dataset not found at {data_path}")

    df = pd.read_csv(data_path)
    
    time_col = 'Unnamed: 0' if 'Unnamed: 0' in df.columns else 'timestamp'
    df['timestamp'] = pd.to_datetime(df[time_col])
    df = df.sort_values('timestamp').reset_index(drop=True)
    if 'Unnamed: 0' in df.columns:
        df = df.drop(columns=['Unnamed: 0'])
        
    return df

def engineer_features(df: pd.DataFrame) -> Tuple[pd.DataFrame, List[str]]:
    df = df.copy()
    
    # Derived loss-to-load ratios
    df['grid1_loss_ratio'] = df['grid1-loss'] / np.maximum(df['grid1-load'], 1e-5)
    df['grid2_loss_ratio'] = df['grid2-loss'] / np.maximum(df['grid2-load'], 1e-5)
    df['grid3_loss_ratio'] = df['grid3-loss'] / np.maximum(df['grid3-load'], 1e-5)
    
    # Total system load and loss
    df['total_load'] = df['grid1-load'] + df['grid2-load'] + df['grid3-load']
    df['total_loss'] = df['grid1-loss'] + df['grid2-loss'] + df['grid3-loss']
    df['system_loss_ratio'] = df['total_loss'] / np.maximum(df['total_load'], 1e-5)

    feature_cols = (
        RAW_OPERATIONAL_FEATURES +
        CYCLICAL_FEATURES +
        ['grid1_loss_ratio', 'grid2_loss_ratio', 'grid3_loss_ratio', 'total_load', 'total_loss', 'system_loss_ratio']
    )
    
    return df, feature_cols

def preprocess_and_split(df: pd.DataFrame) -> Dict:
    """
    Cleans NaNs using forward-fill + median fill, performs chronological split (70/15/15),
    and fits StandardScaler on training set.
    """
    processed_df, feature_cols = engineer_features(df)
    
    # Impute missing values
    imputed_df = processed_df.copy()
    imputed_df[feature_cols] = imputed_df[feature_cols].ffill().bfill()
    for col in feature_cols:
        if imputed_df[col].isnull().any():
            imputed_df[col] = imputed_df[col].fillna(imputed_df[col].median())
            
    n = len(imputed_df)
    train_end = int(n * 0.70)
    val_end = int(n * 0.85)
    
    train_df = imputed_df.iloc[:train_end].copy()
    val_df = imputed_df.iloc[train_end:val_end].copy()
    test_df = imputed_df.iloc[val_end:].copy()
    
    scaler = StandardScaler()
    X_train = scaler.fit_transform(train_df[feature_cols])
    X_val = scaler.transform(val_df[feature_cols])
    X_test = scaler.transform(test_df[feature_cols])
    X_all = scaler.transform(imputed_df[feature_cols])
    
    y_train = train_df['has incorrect data'].values.astype(int)
    y_val = val_df['has incorrect data'].values.astype(int)
    y_test = test_df['has incorrect data'].values.astype(int)
    y_all = imputed_df['has incorrect data'].values.astype(int)
    
    return {
        "df": imputed_df,
        "feature_cols": feature_cols,
        "scaler": scaler,
        "train": {"X": X_train, "y": y_train, "df": train_df},
        "val": {"X": X_val, "y": y_val, "df": val_df},
        "test": {"X": X_test, "y": y_test, "df": test_df},
        "all": {"X": X_all, "y": y_all, "df": imputed_df}
    }
