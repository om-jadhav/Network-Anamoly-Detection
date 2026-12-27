# AI-Based Network Anomaly Detection (NEXUSSEC)

Binary classification of network flows (benign or attack) on the CIC-IDS2017 dataset, served by a FastAPI backend with a React dashboard.

## Features

- Data cleaning, validation and train/test splitting scripts
- A `HistGradientBoostingClassifier` using 78 flow features, with a 0.20 attack threshold
- Dashboard pages for overview, attack analytics, model performance and traffic prediction

## Results

Held-out test set of 562,428 flows:

| Metric | Value |
|---|---:|
| Accuracy | 99.79% |
| Attack precision | 99.01% |
| Attack recall | 99.92% |
| Attack F1-score | 99.46% |
| False-positive rate | 0.24% |

**Limitation:** train and test rows come from the same pool of captures (identical feature rows are kept on one side). These scores do not show how the model performs on a new capture day or a different network.

## Project structure

```text
backend/    FastAPI app and prediction logic
frontend/   React + Vite dashboard
src/        Data preparation, training and evaluation scripts
data/       Dataset files (not in Git)
models/     Saved models (.joblib files are not in Git)
outputs/    Reports and JSON used by the dashboard (not in Git)
```

## Setup

You need Python and Node.js 18 or newer. Run these from the folder where you want the project.

```bash
git clone https://github.com/om-jadhav/Network-Anamoly-Detection.git
cd Network-Anamoly-Detection
python -m venv .venv
.venv\Scripts\activate          # Windows
source .venv/bin/activate       # Linux or macOS
pip install -r requirements.txt
```

## Dataset and model

The models and reports are not in the repository, so build them after cloning.

1. Download `MachineLearningCSV.zip` from the [CIC-IDS2017 page](https://www.unb.ca/cic/datasets/ids-2017.html).
2. Extract the CSV files into `data/MachineLearningCSV/`.
3. From the project root, run these in order:

```bash
python src/combine_datasets.py
python src/validate_combined_dataset.py
python src/prepare_binary_dataset.py
python src/split_dataset.py
python src/train_tuned_model.py
python src/compare_models.py
python src/evaluate_tree_model.py
python src/evaluate_by_attack_type.py
python src/generate_model_performance.py
python src/generate_analytics.py
```

## Run the app

Backend, from the project root (not from `backend/`):

```bash
uvicorn backend.main:app --reload
```

Frontend, in a second terminal:

```bash
cd frontend
copy .env.example .env          # Windows
cp .env.example .env            # Linux or macOS
npm install
npm run dev
```

Open http://localhost:5173.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Status check |
| GET | `/api/analytics` | Dataset analytics |
| GET | `/api/model-performance` | Evaluation results |
| POST | `/api/predict` | Classify one flow: `{"features": {...}}` with all 78 features |

## Trying a prediction

`python src/make_demo_rows.py` saves a few benign and attack rows from the test set to `data/processed/demo_rows.csv`. Load that file on the Traffic Prediction page.

## Note

This is an educational project, not a replacement for a security monitoring system.

## Author

Om Jadhav ([GitHub](https://github.com/om-jadhav))