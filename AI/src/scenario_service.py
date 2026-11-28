
from AI.src.model_service import predict_price


def simulate_scenario(
    input_data,
    production_drop=0,
    stock_drop=0,
    rainfall_drop=0
):
    """
    Simulate agricultural changes and calculate
    their impact on the blended Model C prediction.
    """

    if not isinstance(input_data, dict):
        raise ValueError("Input data must be a dictionary.")

    changes = {
        "production_drop": production_drop,
        "stock_drop": stock_drop,
        "rainfall_drop": rainfall_drop
    }

    for name, value in changes.items():
        if not isinstance(value, (int, float)) or isinstance(value, bool):
            raise ValueError(f"{name} must be numeric.")

        if not 0 <= value <= 100:
            raise ValueError(f"{name} must be between 0 and 100.")

    required = [
        "Production_Tonnes",
        "Available_Stock",
        "Rainfall"
    ]

    missing = [key for key in required if key not in input_data]

    if missing:
        raise ValueError(f"Missing scenario features: {missing}")

    # Baseline prediction
    baseline = predict_price(input_data)["baseline_prediction"]

    # Create modified scenario inputs
    scenario_data = input_data.copy()

    scenario_data["Production_Tonnes"] *= (
        1 - production_drop / 100
    )

    scenario_data["Available_Stock"] *= (
        1 - stock_drop / 100
    )

    scenario_data["Rainfall"] *= (
        1 - rainfall_drop / 100
    )

    # Scenario prediction
    scenario_price = predict_price(scenario_data)["baseline_prediction"]

    # Calculate impact
    difference = scenario_price - baseline

    percentage_change = (
        (difference / baseline) * 100
        if baseline != 0 else 0
    )

    return {
        "model": "Model C",
        "commodity": input_data["Commodity"],
        "district": input_data["District"],
        "scenario": {
            "production_decrease_pct": production_drop,
            "stock_decrease_pct": stock_drop,
            "rainfall_decrease_pct": rainfall_drop
        },
        "baseline_price": round(baseline, 2),
        "scenario_price": round(scenario_price, 2),
        "price_difference": round(difference, 2),
        "percentage_change": round(percentage_change, 2),
        "interpretation": (
            "Predicted price increase"
            if difference > 0 else
            "Predicted price decrease"
            if difference < 0 else
            "No predicted price change"
        )
    }
