
import pandas as pd
import joblib

from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

# Load training and testing data
train = pd.read_csv("AI/outputs/robust_price_train.csv")
test = pd.read_csv("AI/outputs/robust_price_test.csv")

# Define target
target = "Modal_Price"

# Define input features
categorical_features = [
    "State",
    "District",
    "Commodity"
]

numerical_features = [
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

features = categorical_features + numerical_features

X_train = train[features]
y_train = train[target]

X_test = test[features]
y_test = test[target]

# Encode categorical features
preprocessor = ColumnTransformer(
    transformers=[
        (
            "categorical",
            OneHotEncoder(handle_unknown="ignore"),
            categorical_features
        )
    ],
    remainder="passthrough"
)

# Build Random Forest pipeline
model = Pipeline(
    steps=[
        ("preprocessor", preprocessor),
        (
            "regressor",
            RandomForestRegressor(
                n_estimators=200,
                max_depth=10,
                min_samples_split=4,
                random_state=42,
                n_jobs=-1
            )
        )
    ]
)

# Train model
print("\nTraining Random Forest model...")

model.fit(X_train, y_train)

# Predict test prices
predictions = model.predict(X_test)

# Evaluate model
mae = mean_absolute_error(y_test, predictions)
rmse = mean_squared_error(y_test, predictions) ** 0.5
r2 = r2_score(y_test, predictions)

print("\n========== MODEL PERFORMANCE ==========")
print(f"MAE:  {mae:.2f}")
print(f"RMSE: {rmse:.2f}")
print(f"R2 Score: {r2:.4f}")

# Save trained model
joblib.dump(
    model,
    "AI/outputs/price_prediction_model.pkl"
)

print("\nModel saved successfully!")
