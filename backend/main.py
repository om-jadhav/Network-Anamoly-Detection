
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
from pydantic import BaseModel
from backend.prediction import predict_traffic, features
import json

app = FastAPI(
    title="NEXUSSEC API",
    description="Network Anomaly Detection Analytics API",
    version="1.0.0"
)

# Allow React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Locate analytics JSON in the project outputs folder
PROJECT_ROOT = Path(__file__).resolve().parent.parent
ANALYTICS_FILE = PROJECT_ROOT / "outputs" / "analytics.json"
MODEL_PERFORMANCE_FILE = PROJECT_ROOT / "outputs" / "model_performance.json"
class TrafficPredictionRequest(BaseModel):
    features: dict[str, float]

@app.get("/")
def home():
    return {
        "message": "NEXUSSEC API is running",
        "status": "online"
    }


@app.get("/api/analytics")
def get_analytics():
    try:
        with open(ANALYTICS_FILE, "r", encoding="utf-8") as file:
            analytics = json.load(file)

        return analytics

    except FileNotFoundError:
        raise HTTPException(
            status_code=404,
            detail="Analytics file not found. Generate analytics.json first."
        )

    except json.JSONDecodeError:
        raise HTTPException(
            status_code=500,
            detail="Analytics JSON file is invalid."
        )

@app.get("/api/model-performance")
def get_model_performance():
    try:
        with open(MODEL_PERFORMANCE_FILE, "r", encoding="utf-8") as file:
            performance = json.load(file)
        return performance

    except FileNotFoundError:
        raise HTTPException(
            status_code=404,
            detail="Model performance file not found. Generate model_performance.json first."
        )

    except json.JSONDecodeError:
        raise HTTPException(
            status_code=500,
            detail="Model performance JSON file is invalid."
        )
    
@app.post("/api/predict")
def predict_network_traffic(request: TrafficPredictionRequest):

    try:
        # Check for missing features
        missing_features = [
            feature for feature in features
            if feature not in request.features
        ]

        if missing_features:
            raise HTTPException(
                status_code=400,
                detail={
                    "message": "Missing required features",
                    "missing_features": missing_features
                }
            )

        # Generate prediction
        result = predict_traffic(request.features)

        return {
            "success": True,
            "result": result
        }

    except HTTPException:
        raise

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(error)}"
        )