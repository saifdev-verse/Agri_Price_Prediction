
import pandas as pd
import matplotlib.pyplot as plt

# Load market price dataset
prices = pd.read_csv("AI/data/commodity_price.csv")

# Convert date column
prices["Arrival_Date"] = pd.to_datetime(prices["Arrival_Date"])

# Commodity-wise price statistics
commodity_analysis = prices.groupby("Commodity")["Modal_Price"].agg(
    ["mean", "min", "max", "std", "count"]
).round(2)

print("\n========== COMMODITY PRICE ANALYSIS ==========")
print(commodity_analysis)

# Average modal price by commodity
average_prices = prices.groupby("Commodity")["Modal_Price"].mean().sort_values()

plt.figure(figsize=(12, 6))
average_prices.plot(kind="bar")

plt.title("Average Modal Price by Commodity")
plt.xlabel("Commodity")
plt.ylabel("Average Modal Price")
plt.xticks(rotation=45, ha="right")
plt.tight_layout()

plt.savefig("AI/outputs/commodity_average_prices.png")
plt.show()


# ==========================================
# DISTRICT-WISE PRICE ANALYSIS
# ==========================================

district_analysis = prices.groupby("District")["Modal_Price"].agg(
    ["mean", "min", "max", "std", "count"]
).round(2)

district_analysis = district_analysis.sort_values(
    by="mean", ascending=False
)

print("\n========== DISTRICT PRICE ANALYSIS ==========")
print(district_analysis)

# Highest and lowest average price districts
highest_district = district_analysis["mean"].idxmax()
lowest_district = district_analysis["mean"].idxmin()

print("\nHighest average price district:", highest_district)
print("Lowest average price district:", lowest_district)

# District-wise average price chart
plt.figure(figsize=(12, 6))

district_analysis["mean"].sort_values().plot(
    kind="bar"
)

plt.title("Average Modal Price by District")
plt.xlabel("District")
plt.ylabel("Average Modal Price")
plt.xticks(rotation=45, ha="right")
plt.tight_layout()

plt.savefig("AI/outputs/district_average_prices.png")
plt.show()


# ==========================================
# AGRICULTURAL CONDITIONS ANALYSIS
# ==========================================

agriculture = pd.read_csv(
    "AI/data/agricultural_conditions.csv"
)

# 1. Production by commodity
production = agriculture.groupby("Commodity")[
    "Production_Tonnes"
].mean().sort_values(ascending=False)

print("\n========== PRODUCTION ANALYSIS ==========")
print(production.round(2))

plt.figure(figsize=(12, 6))
production.plot(kind="bar")

plt.title("Average Production by Commodity")
plt.xlabel("Commodity")
plt.ylabel("Production (Tonnes)")
plt.xticks(rotation=45, ha="right")
plt.tight_layout()
plt.savefig("AI/outputs/production_by_commodity.png")
plt.show()


# 2. Yield by commodity
yield_analysis = agriculture.groupby("Commodity")[
    "Yield_Kg_Per_Hectare"
].mean().sort_values(ascending=False)

print("\n========== YIELD ANALYSIS ==========")
print(yield_analysis.round(2))

plt.figure(figsize=(12, 6))
yield_analysis.plot(kind="bar")

plt.title("Average Crop Yield by Commodity")
plt.xlabel("Commodity")
plt.ylabel("Yield (Kg per Hectare)")
plt.xticks(rotation=45, ha="right")
plt.tight_layout()
plt.savefig("AI/outputs/yield_by_commodity.png")
plt.show()


# 3. Weather condition distribution
weather_counts = agriculture[
    "Weather_Condition_Simulated"
].value_counts()

print("\n========== WEATHER CONDITIONS ==========")
print(weather_counts)

plt.figure(figsize=(8, 6))
weather_counts.plot(kind="bar")

plt.title("Distribution of Weather Conditions")
plt.xlabel("Weather Condition")
plt.ylabel("Number of Records")
plt.tight_layout()
plt.savefig("AI/outputs/weather_distribution.png")
plt.show()


# 4. Estimated crop loss by commodity
crop_loss = agriculture.groupby("Commodity")[
    "Estimated_Crop_Loss_Pct"
].mean().sort_values(ascending=False)

print("\n========== ESTIMATED CROP LOSS ==========")
print(crop_loss.round(2))

plt.figure(figsize=(12, 6))
crop_loss.plot(kind="bar")

plt.title("Average Estimated Crop Loss by Commodity")
plt.xlabel("Commodity")
plt.ylabel("Estimated Crop Loss (%)")
plt.xticks(rotation=45, ha="right")
plt.tight_layout()
plt.savefig("AI/outputs/crop_loss_by_commodity.png")
plt.show()
