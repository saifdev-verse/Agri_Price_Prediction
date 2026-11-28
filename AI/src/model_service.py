
import joblib
import pandas as pd

# Load trained models
MODEL_A = joblib.load("AI/outputs/price_prediction_model.pkl")
MODEL_B = joblib.load("AI/outputs/agricultural_price_model.pkl")

FEATURES_A = [
    "State", "District", "Commodity",
    "Production_Tonnes", "Yield_Kg_Per_Hectare",
    "Rainfall", "Temperature", "Crop_Loss_Pct",
    "Available_Stock", "Supply_Change_Pct",
    "Market_Arrivals", "Price_Lag_1", "Price_Lag_2",
    "Price_MA_3", "Month", "Day_of_Year"
]

FEATURES_B = [
    "State", "District", "Commodity",
    "Production_Tonnes", "Yield_Kg_Per_Hectare",
    "Rainfall", "Temperature", "Crop_Loss_Pct",
    "Available_Stock", "Supply_Change_Pct",
    "Market_Arrivals", "Month", "Day_of_Year"
]


def predict_price(input_data):
    """
    Generate a blended Model C price prediction.

    input_data: dictionary containing all required model features.
    """

    if not isinstance(input_data, dict):
        raise ValueError("Input must be a dictionary.")

    required = set(FEATURES_A + FEATURES_B)
    missing = required - set(input_data.keys())

    if missing:
        raise ValueError(f"Missing features: {sorted(missing)}")

    input_df = pd.DataFrame([input_data])

    prediction_a = float(
        MODEL_A.predict(input_df[FEATURES_A])[0]
    )

    prediction_b = float(
        MODEL_B.predict(input_df[FEATURES_B])[0]
    )

    prediction_c = (prediction_a + prediction_b) / 2

    return {
        "model": "Model C",
        "baseline_prediction": round(prediction_c, 2)
    }
