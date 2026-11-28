
import pandas as pd

# Load existing analysis results
correlations = pd.read_csv(
    "AI/outputs/commodity_wise_price_correlations.csv"
)

importance = pd.read_csv(
    "AI/outputs/agricultural_feature_importance.csv"
)

# Remove categorical one-hot features for the main driver summary
importance["Driver"] = importance["Feature"].str.replace(
    "remainder__", "", regex=False
).str.replace(
    "categorical__", "", regex=False
)

# Aggregate importance by original feature
importance_summary = (
    importance.groupby("Driver")["Importance"]
    .sum()
    .sort_values(ascending=False)
)

print("\n========== OVERALL AGRICULTURAL DRIVERS ==========")
print(importance_summary.round(4).to_string())

print("\n========== COMMODITY-WISE PRICE DRIVERS ==========")

for commodity, group in correlations.groupby("Commodity"):

    group = group.dropna(subset=["Correlation"])

    strongest_positive = group.loc[
        group["Correlation"].idxmax()
    ]

    strongest_negative = group.loc[
        group["Correlation"].idxmin()
    ]

    print(f"\nCommodity: {commodity}")

    print(
        "Strongest positive relationship:",
        strongest_positive["Driver"],
        round(strongest_positive["Correlation"], 3)
    )

    print(
        "Strongest negative relationship:",
        strongest_negative["Driver"],
        round(strongest_negative["Correlation"], 3)
    )

# Save overall driver importance
importance_summary.to_csv(
    "AI/outputs/overall_driver_importance.csv"
)

print("\nInflation driver analysis completed!")
