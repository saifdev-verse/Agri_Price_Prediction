
import pandas as pd
import joblib

from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)

# Load test dataset
test = pd.read_csv("AI/outputs/price_test.csv")

y_actual = test["Modal_Price"]

# Load trained models
model_a = joblib.load(
    "AI/outputs/price_prediction_model.pkl"
)

model_b = joblib.load(
    "AI/outputs/agricultural_price_model.pkl"
)

# Model A features
features_a = [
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
    "Price_MA_3",
    "Month",
    "Day_of_Year"
]

# Model B features
features_b = [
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
    "Month",
    "Day_of_Year"
]

# Generate predictions
prediction_a = model_a.predict(test[features_a])
prediction_b = model_b.predict(test[features_b])

# Combine predictions
prediction_c = (prediction_a + prediction_b) / 2

# Evaluation function
def evaluate_model(name, actual, predicted):

    mae = mean_absolute_error(actual, predicted)

    rmse = mean_squared_error(
        actual,
        predicted
    ) ** 0.5

    r2 = r2_score(actual, predicted)

    return {
        "Model": name,
        "MAE": mae,
        "RMSE": rmse,
        "R2 Score": r2
    }

# Compare all three models
results = [
    evaluate_model("Model A", y_actual, prediction_a),
    evaluate_model("Model B", y_actual, prediction_b),
    evaluate_model("Model C", y_actual, prediction_c)
]

results_df = pd.DataFrame(results)

print("\n========== MODEL COMPARISON ==========")
print(results_df.round(4).to_string(index=False))

# Save comparison
results_df.to_csv(
    "AI/outputs/model_comparison.csv",
    index=False
)

# Save combined predictions
comparison = pd.DataFrame({
    "Actual_Price": y_actual,
    "Model_A_Prediction": prediction_a,
    "Model_B_Prediction": prediction_b,
    "Model_C_Prediction": prediction_c
})

comparison.to_csv(
    "AI/outputs/combined_predictions.csv",
    index=False
)

print("\nModel comparison saved successfully!")
print("Combined predictions saved successfully!")
