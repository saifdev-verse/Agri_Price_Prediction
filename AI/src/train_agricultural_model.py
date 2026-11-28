
import pandas as pd
import joblib

from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

# Load datasets
train = pd.read_csv("AI/outputs/robust_price_train.csv")
test = pd.read_csv("AI/outputs/robust_price_test.csv")

# Target
target = "Modal_Price"

# Categorical features
categorical_features = [
    "State",
    "District",
    "Commodity"
]

# Agricultural and supply features
numerical_features = [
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

features = categorical_features + numerical_features

# Split inputs and target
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

# Create Random Forest model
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
print("\nTraining Agricultural Driver Model...")

model.fit(X_train, y_train)

# Generate predictions
predictions = model.predict(X_test)

# Evaluate model
mae = mean_absolute_error(y_test, predictions)
rmse = mean_squared_error(y_test, predictions) ** 0.5
r2 = r2_score(y_test, predictions)

print("\n========== MODEL B PERFORMANCE ==========")
print(f"MAE: {mae:.2f}")
print(f"RMSE: {rmse:.2f}")
print(f"R2 Score: {r2:.4f}")

# Save model
joblib.dump(
    model,
    "AI/outputs/agricultural_price_model.pkl"
)

print("\nAgricultural Driver Model saved successfully!")
