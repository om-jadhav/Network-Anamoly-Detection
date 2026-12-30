"""Train on Monday-Thursday, test on Friday, with and without Destination Port.

Does not change the saved model or the dashboard.
"""
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data" / "MachineLearningCSV"
FEATURES_FILE = ROOT / "models" / "network_anomaly_tree_features.joblib"
OUTPUT_FILE = ROOT / "outputs" / "unseen_day_evaluation.txt"

# Close to the sample size used for the saved model
TRAIN_SAMPLE = 80_000
THRESHOLD = 0.20
SEED = 42


def load(path, features):
    df = pd.read_csv(path, encoding="utf-8-sig", encoding_errors="replace", low_memory=False)
    df.columns = df.columns.str.strip()
    values = df[features].apply(pd.to_numeric, errors="coerce").replace([np.inf, -np.inf], np.nan)
    # Same rows removed as in validate_combined_dataset.py
    keep = values.notna().all(axis=1) & (values["Flow Duration"] >= 0)
    return values[keep].astype(np.float32), df.loc[keep, "Label"].str.strip()


def main():
    features = list(joblib.load(FEATURES_FILE))
    files = sorted(DATA_DIR.glob("*.csv"))
    test_files = [f for f in files if f.name.lower().startswith("friday")]
    train_files = [f for f in files if f not in test_files]

    if len(train_files) != 5 or len(test_files) != 3:
        raise SystemExit(
            f"Expected 5 Monday-Thursday and 3 Friday CSV files in {DATA_DIR}, "
            f"found {len(train_files)} and {len(test_files)}."
        )

    print("Loading Monday-Thursday...")
    parts = [load(f, features) for f in train_files]
    X_train = pd.concat([x for x, _ in parts], ignore_index=True)
    y_train = (pd.concat([y for _, y in parts], ignore_index=True) != "BENIGN").astype(int)
    del parts

    X_train = X_train.sample(min(TRAIN_SAMPLE, len(X_train)), random_state=SEED)
    y_train = y_train.loc[X_train.index].to_numpy()

    # Balance the total weight of benign and attack rows, as in compare_models.py
    counts = np.bincount(y_train, minlength=2)
    weights = len(y_train) / (2 * counts[y_train])

    print("Loading Friday...")
    parts = [load(f, features) for f in test_files]
    X_test = pd.concat([x for x, _ in parts], ignore_index=True)
    labels = pd.concat([y for _, y in parts], ignore_index=True)
    del parts

    y_test = (labels != "BENIGN").to_numpy()
    lines = [
        "UNSEEN-DAY TEST: train Monday-Thursday, test Friday",
        f"Training sample: {len(y_train):,} ({counts[1]:,} attacks)",
        f"Test rows: {len(y_test):,} ({y_test.sum():,} attacks)",
        f"Threshold: {THRESHOLD}",
    ]

    for title, columns in [
        ("All features", features),
        ("Without Destination Port", [f for f in features if f != "Destination Port"]),
    ]:
        print(f"Training: {title}...")
        model = HistGradientBoostingClassifier(
            max_iter=100,
            max_leaf_nodes=31,
            learning_rate=0.1,
            l2_regularization=1.0,
            early_stopping=False,
            random_state=SEED,
        )
        model.fit(X_train[columns], y_train, sample_weight=weights)
        flagged = model.predict_proba(X_test[columns])[:, 1] >= THRESHOLD

        true_positives = (flagged & y_test).sum()
        precision = true_positives / max(flagged.sum(), 1)
        recall = true_positives / max(y_test.sum(), 1)
        false_positive_rate = flagged[~y_test].mean()

        lines += [
            "",
            f"== {title} ==",
            f"Attack precision:    {precision:.2%}",
            f"Attack recall:       {recall:.2%}",
            f"False-positive rate: {false_positive_rate:.2%}",
        ]
        for name in sorted(labels[y_test].unique()):
            rows = (labels == name).to_numpy()
            lines.append(f"{name} recall: {flagged[rows].mean():.2%} ({flagged[rows].sum():,} of {rows.sum():,})")

    report = "\n".join(lines)
    print("\n" + report)
    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_FILE.write_text(report, encoding="utf-8")
    print(f"\nSaved to {OUTPUT_FILE}")


if __name__ == "__main__":
    main()