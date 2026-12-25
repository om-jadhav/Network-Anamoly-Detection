
from pathlib import Path

import joblib
import numpy as np


# -----------------------------------------
# 1. Project paths
# -----------------------------------------

PROJECT_ROOT = Path(__file__).resolve().parent.parent
MODEL_DIR = PROJECT_ROOT / "models"

MODEL_PATH = MODEL_DIR / "network_anomaly_tree_model.joblib"
FEATURES_PATH = MODEL_DIR / "network_anomaly_tree_features.joblib"


# -----------------------------------------
# 2. Load trained model and feature names
# -----------------------------------------

model = joblib.load(MODEL_PATH)
features = joblib.load(FEATURES_PATH)

THRESHOLD = 0.20


# -----------------------------------------
# 3. Prediction function
# -----------------------------------------

def predict_traffic(input_features: dict):

    # Check whether all required features are provided
    missing_features = [
        feature for feature in features
        if feature not in input_features
    ]

    if missing_features:
        raise ValueError(
            f"Missing features: {missing_features}"
        )

    # Arrange values in the exact training order
    try:
        values = [
            float(input_features[feature])
            for feature in features
        ]
    except (TypeError, ValueError):
        raise ValueError(
            "All network traffic features must be numeric."
        )

    # Convert values into a NumPy array
    X = np.array([values], dtype=np.float32)

    # Reject invalid numerical values
    if not np.isfinite(X).all():
        raise ValueError(
            "Feature values must be finite numbers."
        )

    # Get attack probability
    probability = float(model.predict_proba(X)[0][1])

    # Apply classification threshold
    prediction = (
        "ATTACK"
        if probability >= THRESHOLD
        else "BENIGN"
    )

    return {
        "prediction": prediction,
        "attack_probability": round(probability * 100, 2),
        "threshold": THRESHOLD
    }
