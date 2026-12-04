import json
import pandas as pd
from pathlib import Path

# Dataset location
DATASET_PATH = Path("data/processed/cicids2017_binary.csv")

# Count records without loading the entire dataset into memory
target_counts = {}
label_counts = {}
total_records = 0

print("Reading dataset...")

for chunk in pd.read_csv(
    DATASET_PATH,
    usecols=["Label", "Target"],
    chunksize=200_000
):
    total_records += len(chunk)

    # Binary classification counts
    counts = chunk["Target"].value_counts(dropna=False)
    for value, count in counts.items():
        target_counts[value] = target_counts.get(value, 0) + int(count)

    # Original attack category counts
    counts = chunk["Label"].value_counts(dropna=False)
    for value, count in counts.items():
        label_counts[value] = label_counts.get(value, 0) + int(count)

print("\n========== DATASET OVERVIEW ==========")
print(f"Total network flows: {total_records:,}")

print("\n========== BINARY CLASS DISTRIBUTION ==========")

for label, count in sorted(target_counts.items(), key=lambda x: str(x[0])):
    percentage = (count / total_records) * 100
    print(f"{label}: {count:,} ({percentage:.2f}%)")

print("\n========== ATTACK CATEGORY DISTRIBUTION ==========")

for label, count in sorted(label_counts.items(), key=lambda x: str(x[0])):
    percentage = (count / total_records) * 100
    print(f"{label}: {count:,} ({percentage:.2f}%)")

print("\nAnalytics generation completed!")
# Prepare analytics data
analytics = {
    "total_flows": total_records,
    "binary_distribution": {
        str(label): {
            "count": count,
            "percentage": round((count / total_records) * 100, 2)
        }
        for label, count in target_counts.items()
    },
    "attack_distribution": {
        str(label): {
            "count": count,
            "percentage": round((count / total_records) * 100, 2)
        }
        for label, count in label_counts.items()
    }
}

# Create outputs directory if it doesn't exist
Path("outputs").mkdir(parents=True, exist_ok=True)

# Save JSON
with open("outputs/analytics.json", "w") as file:
    json.dump(analytics, file, indent=4)

print("\nAnalytics saved to outputs/analytics.json")