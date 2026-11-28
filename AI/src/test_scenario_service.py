
from AI.src.scenario_service import simulate_scenario
import pandas as pd
import json

# Load an existing test observation
data = pd.read_csv("AI/outputs/robust_price_test.csv")

# Select Tomato from Hyderabad
selected = data[
    (data["Commodity"] == "Tomato") &
    (data["District"] == "Hyderabad")
].copy()

if selected.empty:
    raise ValueError("Tomato data for Hyderabad not found.")

selected["Arrival_Date"] = pd.to_datetime(selected["Arrival_Date"])
row = selected.sort_values("Arrival_Date").iloc[-1]

# Convert the observation into a dictionary
input_data = row.to_dict()

# Run scenario
result = simulate_scenario(
    input_data=input_data,
    production_drop=10,
    stock_drop=15,
    rainfall_drop=20
)

print(json.dumps(result, indent=4))
