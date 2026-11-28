
import pandas as pd

# Load existing feature-engineered dataset
data = pd.read_csv("AI/outputs/modeling_dataset.csv")

data["Arrival_Date"] = pd.to_datetime(data["Arrival_Date"])

# Remove rows without sufficient historical price information
data = data.dropna(
    subset=["Price_Lag_1", "Price_Lag_2", "Price_MA_3"]
).copy()

# Sort chronologically
data = data.sort_values("Arrival_Date").reset_index(drop=True)

# Split using unique dates to prevent same-date overlap
dates = sorted(data["Arrival_Date"].unique())
cutoff = dates[int(len(dates) * 0.80)]

train = data[data["Arrival_Date"] < cutoff].copy()
test = data[data["Arrival_Date"] >= cutoff].copy()

# Remove target-derived price change feature
train = train.drop(columns=["Price_Change_Pct"])
test = test.drop(columns=["Price_Change_Pct"])

# Save corrected datasets
train.to_csv("AI/outputs/robust_price_train.csv", index=False)
test.to_csv("AI/outputs/robust_price_test.csv", index=False)

print("\n========== CORRECTED CHRONOLOGICAL SPLIT ==========")
print("Total observations:", len(data))
print("Training observations:", len(train))
print("Testing observations:", len(test))

print("\nTraining period:")
print(train["Arrival_Date"].min(), "to", train["Arrival_Date"].max())

print("\nTesting period:")
print(test["Arrival_Date"].min(), "to", test["Arrival_Date"].max())

print("\nTraining and testing date overlap:",
      set(train["Arrival_Date"]) & set(test["Arrival_Date"]))

print("\nCorrected datasets saved successfully!")
