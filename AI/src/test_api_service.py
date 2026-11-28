
import pandas as pd
import json

from AI.src.api_service import (
    get_price_prediction,
    run_scenario
)

# Load sample input
data = pd.read_csv("AI/outputs/robust_price_test.csv")

selected = data[
    (data["Commodity"] == "Tomato") &
    (data["District"] == "Hyderabad")
].copy()

if selected.empty:
    raise ValueError("No Tomato record found for Hyderabad.")

selected["Arrival_Date"] = pd.to_datetime(
    selected["Arrival_Date"]
)

input_data = (
    selected.sort_values("Arrival_Date")
    .iloc[-1]
    .to_dict()
)

# Test normal price prediction
prediction = get_price_prediction(input_data)

print("\n========== PRICE PREDICTION ==========")
print(json.dumps(prediction, indent=4, default=str))

# Test scenario analysis
scenario = run_scenario(
    input_data=input_data,
    production_drop=10,
    stock_drop=15,
    rainfall_drop=20
)

print("\n========== SCENARIO ANALYSIS ==========")
print(json.dumps(scenario, indent=4, default=str))
