
import pandas as pd
import joblib
import shap
import matplotlib.pyplot as plt

# Load Model B
model = joblib.load(
    "AI/outputs/agricultural_price_model.pkl"
)

# Load test data
test = pd.read_csv("AI/outputs/robust_price_test.csv")

# Select Model B features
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
    "Month",
    "Day_of_Year"
]

X_test = test[features]

# Transform categorical features
preprocessor = model.named_steps["preprocessor"]
X_transformed = preprocessor.transform(X_test)

# Get transformed feature names
feature_names = preprocessor.get_feature_names_out()

# Convert transformed data to DataFrame
X_transformed = pd.DataFrame(
    X_transformed,
    columns=feature_names
)

# Explain Random Forest predictions
regressor = model.named_steps["regressor"]

explainer = shap.TreeExplainer(regressor)

shap_values = explainer.shap_values(
    X_transformed
)

# Global feature importance
shap.summary_plot(
    shap_values,
    X_transformed,
    show=False
)

plt.tight_layout()
plt.savefig(
    "AI/outputs/shap_summary.png",
    dpi=300,
    bbox_inches="tight"
)
plt.show()

# Mean absolute SHAP values
importance = pd.DataFrame({
    "Feature": feature_names,
    "Mean_Absolute_SHAP": abs(shap_values).mean(axis=0)
})

importance = importance.sort_values(
    "Mean_Absolute_SHAP",
    ascending=False
)

importance.to_csv(
    "AI/outputs/shap_feature_importance.csv",
    index=False
)

print("\n========== SHAP DRIVER CONTRIBUTION ==========")
print(importance.head(15).to_string(index=False))

print("\nSHAP analysis completed!")
