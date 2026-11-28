
from AI.src.model_service import predict_price
from AI.src.scenario_service import simulate_scenario


def get_price_prediction(input_data):
    """
    Generate a Model C commodity price prediction.
    """

    try:
        result = predict_price(input_data)

        return {
            "success": True,
            "data": result
        }

    except (ValueError, TypeError) as error:
        return {
            "success": False,
            "error": str(error)
        }


def run_scenario(
    input_data,
    production_drop=0,
    stock_drop=0,
    rainfall_drop=0
):
    """
    Run agricultural scenario analysis using Model C.
    """

    try:
        result = simulate_scenario(
            input_data=input_data,
            production_drop=production_drop,
            stock_drop=stock_drop,
            rainfall_drop=rainfall_drop
        )

        return {
            "success": True,
            "data": result
        }

    except (ValueError, TypeError) as error:
        return {
            "success": False,
            "error": str(error)
        }
