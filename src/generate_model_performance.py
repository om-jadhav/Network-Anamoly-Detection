
import json
import re
from pathlib import Path


# Project paths
PROJECT_ROOT = Path(__file__).resolve().parent.parent
OUTPUT_DIR = PROJECT_ROOT / "outputs"

TREE_REPORT = OUTPUT_DIR / "tree_test_evaluation.txt"
ATTACK_REPORT = OUTPUT_DIR / "attack_type_evaluation.txt"
JSON_OUTPUT = OUTPUT_DIR / "model_performance.json"


def read_report(file_path):
    """Read an evaluation report."""
    if not file_path.exists():
        raise FileNotFoundError(f"Report not found: {file_path}")

    return file_path.read_text(encoding="utf-8")


def extract_value(pattern, text, field_name):
    """Extract a single value using a regular expression."""
    match = re.search(pattern, text, re.IGNORECASE | re.MULTILINE)

    if not match:
        raise ValueError(f"Could not find {field_name} in evaluation report.")

    return match.group(1)


def extract_attack_performance(text):
    """Extract performance results for each attack category."""

    pattern = re.compile(
        r"Label:\s*(.*?)\s+"
        r"Total records:\s*([\d,]+)\s+"
        r"Attack records:\s*([\d,]+)\s+"
        r"Detected attacks:\s*([\d,]+)\s+"
        r"Missed attacks:\s*([\d,]+)\s+"
        r"Detection recall:\s*([\d.]+)",
        re.IGNORECASE
    )

    attacks = []

    for match in pattern.finditer(text):
        name = match.group(1).strip()

        # BENIGN is not an attack category
        if name.upper() == "BENIGN":
            continue

        attacks.append({
            "name": name,
            "total": int(match.group(2).replace(",", "")),
            "detected": int(match.group(4).replace(",", "")),
            "missed": int(match.group(5).replace(",", "")),
            "recall": round(float(match.group(6)) * 100, 2)
        })

    if not attacks:
        raise ValueError("No attack categories found in attack evaluation report.")

    return attacks


def generate_model_performance():

    print("Reading model evaluation reports...")

    tree_report = read_report(TREE_REPORT)
    attack_report = read_report(ATTACK_REPORT)

    # Extract main evaluation metrics
    test_records = int(extract_value(
        r"Test records:\s*([\d,]+)",
        tree_report,
        "test records"
    ).replace(",", ""))

    threshold = float(extract_value(
        r"Threshold:\s*([\d.]+)",
        tree_report,
        "decision threshold"
    ))

    accuracy = float(extract_value(
        r"Accuracy:\s*([\d.]+)",
        tree_report,
        "accuracy"
    )) * 100

    precision = float(extract_value(
        r"Attack precision:\s*([\d.]+)",
        tree_report,
        "attack precision"
    )) * 100

    recall = float(extract_value(
        r"Attack recall:\s*([\d.]+)",
        tree_report,
        "attack recall"
    )) * 100

    f1_score = float(extract_value(
        r"Attack F1-score:\s*([\d.]+)",
        tree_report,
        "attack F1-score"
    )) * 100

    false_positive_rate = float(extract_value(
        r"False-positive rate:\s*([\d.]+)",
        tree_report,
        "false-positive rate"
    )) * 100

    # Extract confusion matrix
    matrix_pattern = (
        r"Confusion matrix.*?"
        r"\[\[\s*(\d+)\s*,\s*(\d+)\s*\]\s*,?\s*"
        r"\[\s*(\d+)\s*,\s*(\d+)\s*\]\]"
    )

    matrix_match = re.search(
        matrix_pattern,
        tree_report,
        re.IGNORECASE | re.DOTALL
    )

    if not matrix_match:
        raise ValueError("Could not extract confusion matrix.")

    true_negative, false_positive, false_negative, true_positive = (
        int(value) for value in matrix_match.groups()
    )

    # Extract attack-wise results
    attack_performance = extract_attack_performance(attack_report)

    # Prepare structured performance data
    performance_data = {
        "model": {
            "name": "HistGradientBoostingClassifier",
            "type": "Binary Classification",
            "features": 78,
            "dataset": "CIC-IDS2017",
            "threshold": threshold,
            "evaluation_type": "Offline Held-out Test Evaluation",
            "total_test_records": test_records
        },

        "metrics": {
            "accuracy": round(accuracy, 2),
            "precision": round(precision, 2),
            "recall": round(recall, 2),
            "f1_score": round(f1_score, 2),
            "false_positive_rate": round(false_positive_rate, 2)
        },

        "confusion_matrix": {
            "true_negative": true_negative,
            "false_positive": false_positive,
            "false_negative": false_negative,
            "true_positive": true_positive
        },

        "attack_performance": attack_performance
    }

    # Save JSON
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    with open(JSON_OUTPUT, "w", encoding="utf-8") as file:
        json.dump(performance_data, file, indent=4)

    print("\nModel performance JSON generated successfully!")
    print(f"Output: {JSON_OUTPUT}")

    print("\nEvaluation summary:")
    print(f"Test records: {test_records:,}")
    print(f"Accuracy: {accuracy:.2f}%")
    print(f"Attack precision: {precision:.2f}%")
    print(f"Attack recall: {recall:.2f}%")
    print(f"Attack F1-score: {f1_score:.2f}%")
    print(f"Attack categories: {len(attack_performance)}")


if __name__ == "__main__":
    try:
        generate_model_performance()
    except (FileNotFoundError, ValueError) as error:
        print(f"\nERROR: {error}")
