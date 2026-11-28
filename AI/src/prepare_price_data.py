
import pandas as pd

# Load modelling dataset
data = pd.read_csv("AI/outputs/modeling_dataset.csv")

# Convert date
data["Arrival_Date"] = pd.to_datetime(data["Arrival_Date"])

# Remove rows where historical price features are unavailable
data = data.dropna(
    subset=[
        "Price_Lag_1",
        "Price_Lag_2",
        "Price_Change_Pct",
        "Price_MA_3"
    ]
).copy()

# Select features for price prediction
features = [
    "State",
    "District",
    "Commodity",
    "Production_Tonnes",
    "Yield_Kg_Per_Hectare",
    "Rainfall",
    "Temperature",
    "Crop_Loss_Pct",
    "Available_Stock",
    "Supply_Change_Pct",
    "Market_Arrivals",
    "Price_Lag_1",
    "Price_Lag_2",
    "Price_Change_Pct",
    "Price_MA_3",
    "Month",
    "Day_of_Year"
]

target = "Modal_Price"

# Create training dataset
price_data = data[
    ["Arrival_Date"] + features + [target]
].copy()

# Save dataset
price_data.to_csv(
    "AI/outputs/price_training_data.csv",
    index=False
)

print("\n========== PRICE TRAINING DATA ==========")
print("Rows:", price_data.shape[0])
print("Columns:", price_data.shape[1])

print("\nMissing values:")
print(price_data.isnull().sum())

print("\nCommodity distribution:")
print(price_data["Commodity"].value_counts())

print("\nSample records:")
print(price_data.head())

print("\nPrice training dataset saved successfully!")
