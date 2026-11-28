
import pandas as pd
import joblib

# ==========================================
# 1. LOAD MODELS AND DATASET
# ==========================================

model_a = joblib.load("AI/outputs/price_prediction_model.pkl")
model_b = joblib.load("AI/outputs/agricultural_price_model.pkl")

data = pd.read_csv("AI/outputs/robust_price_test.csv")

# ==========================================
# 2. MODEL FEATURES
# ==========================================

features_a = [
    "State", "District", "Commodity",
    "Production_Tonnes", "Yield_Kg_Per_Hectare",
    "Rainfall", "Temperature", "Crop_Loss_Pct",
    "Available_Stock", "Supply_Change_Pct",
    "Market_Arrivals", "Price_Lag_1", "Price_Lag_2",
    "Price_MA_3", "Month", "Day_of_Year"
]

features_b = [
    "State", "District", "Commodity",
    "Production_Tonnes", "Yield_Kg_Per_Hectare",
    "Rainfall", "Temperature", "Crop_Loss_Pct",
    "Available_Stock", "Supply_Change_Pct",
    "Market_Arrivals", "Month", "Day_of_Year"
]

required_columns = set(
    features_a + features_b + ["Arrival_Date"]
)

missing_columns = required_columns - set(data.columns)

if missing_columns:
    raise ValueError(
        f"Missing columns: {sorted(missing_columns)}"
    )


# ==========================================
# 3. GET SCENARIO INPUTS
# ==========================================

def get_percentage(prompt):

    while True:
        try:
            value = float(input(prompt))

            if 0 <= value <= 100:
                return value

            print("Enter a value between 0 and 100.")

        except ValueError:
            print("Enter a valid number.")


# ==========================================
# 4. SCENARIO ANALYSIS ENGINE
# ==========================================

def simulate_scenario(
    commodity,
    district,
    production_drop,
    stock_drop,
    rainfall_drop
):

    selected = data[
        (data["Commodity"].str.strip().str.lower() == commodity.lower()) &
        (data["District"].str.strip().str.lower() == district.lower())
    ].copy()

    if selected.empty:
        raise ValueError(
            "No matching commodity and district found."
        )

    selected["Arrival_Date"] = pd.to_datetime(
        selected["Arrival_Date"]
    )

    selected = selected.sort_values("Arrival_Date")

    # Latest available observation
    baseline = selected.iloc[[-1]].copy()
    scenario = baseline.copy()

    # Apply scenario changes
    scenario["Production_Tonnes"] *= (
        1 - production_drop / 100
    )

    scenario["Available_Stock"] *= (
        1 - stock_drop / 100
    )

    scenario["Rainfall"] *= (
        1 - rainfall_drop / 100
    )

    # ======================================
    # 5. BASELINE PREDICTIONS
    # ======================================

    baseline_a = float(
        model_a.predict(baseline[features_a])[0]
    )

    baseline_b = float(
        model_b.predict(baseline[features_b])[0]
    )

    # Model C: Equal-weight blend
    baseline_c = (baseline_a + baseline_b) / 2

    # ======================================
    # 6. SCENARIO PREDICTIONS
    # ======================================

    scenario_a = float(
        model_a.predict(scenario[features_a])[0]
    )

    scenario_b = float(
        model_b.predict(scenario[features_b])[0]
    )

    scenario_c = (scenario_a + scenario_b) / 2

    # ======================================
    # 7. CALCULATE PRICE IMPACT
    # ======================================

    price_difference = scenario_c - baseline_c

    percentage_change = (
        (price_difference / baseline_c) * 100
        if baseline_c != 0 else 0
    )

    # ======================================
    # 8. CREATE RESULTS
    # ======================================

    result = pd.DataFrame([{
        "Commodity": commodity,
        "District": district,
        "Reference_Date": baseline["Arrival_Date"].iloc[0].date(),
        "Production_Decrease_Pct": production_drop,
        "Stock_Decrease_Pct": stock_drop,
        "Rainfall_Decrease_Pct": rainfall_drop,
        "Baseline_Price": round(baseline_c, 2),
        "Scenario_Price": round(scenario_c, 2),
        "Price_Change": round(price_difference, 2),
        "Change_Percentage": round(percentage_change, 2)
    }])

    # Save results
    result.to_csv(
        "AI/outputs/scenario_results.csv",
        index=False
    )

    # ======================================
    # 9. DISPLAY RESULTS
    # ======================================

    print("\n========================================")
    print("       SCENARIO ANALYSIS RESULTS")
    print("========================================")

    print(f"\nCommodity       : {commodity}")
    print(f"District        : {district}")
    print(f"Reference Date  : {baseline['Arrival_Date'].iloc[0].date()}")

    print("\nScenario Changes:")
    print(f"Production      : -{production_drop}%")
    print(f"Available Stock : -{stock_drop}%")
    print(f"Rainfall        : -{rainfall_drop}%")

    print("\nFinal Model: MODEL C (BLENDED MODEL)")

    print(f"\nBaseline Price  : {baseline_c:.2f}")
    print(f"Scenario Price  : {scenario_c:.2f}")
    print(f"Price Difference: {price_difference:.2f}")
    print(f"Percentage Change: {percentage_change:.2f}%")

    if percentage_change > 0:
        print("\nPredicted price increase.")
    elif percentage_change < 0:
        print("\nPredicted price decrease.")
    else:
        print("\nNo predicted price change.")

    print("\nResults saved to AI/outputs/scenario_results.csv")

    return result


# ==========================================
# 10. MAIN PROGRAM
# ==========================================

if __name__ == "__main__":

    print("\n========================================")
    print("       AGRI-PRICE INTELLIGENCE")
    print("          SCENARIO ENGINE")
    print("========================================")

    print("\nAvailable Commodities:")

    commodities = sorted(
        data["Commodity"].dropna().unique()
    )

    print(", ".join(commodities))

    commodity = input("\nEnter commodity: ").strip()

    print("\nAvailable Districts:")

    districts = sorted(
        data["District"].dropna().unique()
    )

    print(", ".join(districts))

    district = input("\nEnter district: ").strip()

    print("\nEnter Scenario Decreases (0-100):")

    production_drop = get_percentage(
        "Production decrease (%): "
    )

    stock_drop = get_percentage(
        "Available stock decrease (%): "
    )

    rainfall_drop = get_percentage(
        "Rainfall decrease (%): "
    )

    try:

        simulate_scenario(
            commodity,
            district,
            production_drop,
            stock_drop,
            rainfall_drop
        )

    except ValueError as error:

        print(f"\nError: {error}")
