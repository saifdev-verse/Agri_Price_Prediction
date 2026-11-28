
from pathlib import Path
import pandas as pd


OUTPUT_DIR = Path(__file__).resolve().parents[1] / "outputs"


def get_driver_analysis(commodity=None):

    correlation_path = OUTPUT_DIR / "commodity_wise_price_correlations.csv"
    importance_path = OUTPUT_DIR / "agricultural_feature_importance.csv"

    correlations = pd.read_csv(correlation_path)
    importance = pd.read_csv(importance_path)

    required_corr = {"Commodity", "Driver", "Correlation"}
    required_importance = {"Feature", "Importance"}

    if not required_corr.issubset(correlations.columns):
        raise ValueError("Invalid commodity correlation CSV columns.")

    if not required_importance.issubset(importance.columns):
        raise ValueError("Invalid feature importance CSV columns.")

    importance["Driver"] = (
        importance["Feature"]
        .str.replace("remainder__", "", regex=False)
        .str.replace("categorical__", "", regex=False)
    )

    overall = (
        importance.groupby("Driver")["Importance"]
        .sum()
        .sort_values(ascending=False)
    )

    if commodity:
        correlations = correlations[
            correlations["Commodity"].str.lower() == commodity.lower()
        ]

        if correlations.empty:
            raise ValueError(f"No analysis found for commodity: {commodity}")

    commodity_results = []

    for name, group in correlations.groupby("Commodity"):

        group = group.dropna(subset=["Correlation"])

        if group.empty:
            continue

        strongest_positive = group.loc[group["Correlation"].idxmax()]
        strongest_negative = group.loc[group["Correlation"].idxmin()]

        commodity_results.append({
            "commodity": str(name),
            "strongest_positive": {
                "driver": str(strongest_positive["Driver"]),
                "correlation": round(float(strongest_positive["Correlation"]), 3)
            },
            "strongest_negative": {
                "driver": str(strongest_negative["Driver"]),
                "correlation": round(float(strongest_negative["Correlation"]), 3)
            },
            "drivers": [
                {
                    "driver": str(row["Driver"]),
                    "correlation": round(float(row["Correlation"]), 3)
                }
                for _, row in group.iterrows()
            ]
        })

    return {
        "success": True,
        "data_note": "Synthetic demonstration dataset; correlations do not establish causation.",
        "overall_driver_importance": [
            {
                "driver": str(name),
                "importance": round(float(value), 4)
            }
            for name, value in overall.items()
        ],
        "commodity_analysis": commodity_results
    }
