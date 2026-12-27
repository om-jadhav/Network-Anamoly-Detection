"""Pick a few benign and attack flows from the test set for the prediction page."""
from pathlib import Path

import pandas as pd

DATA_DIR = Path(__file__).resolve().parent.parent / "data" / "processed"


def main():
    picked = {0: [], 1: []}
    for chunk in pd.read_csv(DATA_DIR / "cicids2017_test.csv", chunksize=100_000):
        for target, parts in picked.items():
            rows = chunk[chunk["Target"] == target]
            if len(rows):
                parts.append(rows.sample(min(3, len(rows)), random_state=42))

    demo = pd.concat(
        pd.concat(parts).sample(frac=1, random_state=42).head(10)
        for parts in picked.values()
    )
    demo.to_csv(DATA_DIR / "demo_rows.csv", index=False)
    print(f"Saved {len(demo)} rows to {DATA_DIR / 'demo_rows.csv'}")


if __name__ == "__main__":
    main()