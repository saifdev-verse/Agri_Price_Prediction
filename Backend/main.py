
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from AI.src.driver_service import get_driver_analysis
from AI.src.price_trend_service import get_price_trends

from AI.src.api_service import get_price_prediction, run_scenario

app = FastAPI(
    title="Agri Price Intelligence API",
    description="Agricultural price prediction and scenario analysis platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


class PriceInput(BaseModel):
    State: str
    District: str
    Commodity: str

    Production_Tonnes: float = Field(ge=0)
    Yield_Kg_Per_Hectare: float = Field(ge=0)

    Rainfall: float = Field(ge=0)
    Temperature: float
    Crop_Loss_Pct: float = Field(ge=0, le=100)

    Available_Stock: float = Field(ge=0)
    Supply_Change_Pct: float
    Market_Arrivals: float = Field(ge=0)

    Price_Lag_1: float = Field(ge=0)
    Price_Lag_2: float = Field(ge=0)
    Price_MA_3: float = Field(ge=0)

    Month: int = Field(ge=1, le=12)
    Day_of_Year: int = Field(ge=1, le=366)


class ScenarioRequest(BaseModel):
    input_data: PriceInput

    production_drop: float = Field(default=0, ge=0, le=100)
    stock_drop: float = Field(default=0, ge=0, le=100)
    rainfall_drop: float = Field(default=0, ge=0, le=100)


@app.get("/")
def root():
    return {
        "message": "Agri Price Intelligence API",
        "status": "running",
        "docs": "/docs"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "ai_models": "loaded"
    }


@app.post("/api/v1/predict")
def predict(request: PriceInput):
    result = get_price_prediction(request.model_dump())

    if not result["success"]:
        raise HTTPException(
            status_code=422,
            detail=result["error"]
        )

    return result


@app.post("/api/v1/scenario")
def scenario(request: ScenarioRequest):
    result = run_scenario(
        input_data=request.input_data.model_dump(),
        production_drop=request.production_drop,
        stock_drop=request.stock_drop,
        rainfall_drop=request.rainfall_drop
    )

    if not result["success"]:
        raise HTTPException(
            status_code=422,
            detail=result["error"]
        )

    return result

@app.get("/api/v1/analysis/drivers")
def driver_analysis(commodity: str = None):
    try:
        return get_driver_analysis(commodity)

    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error))

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))

@app.get("/api/v1/analysis/price-trends")
def price_trends(
    commodity: str = None,
    district: str = None,
    granularity: str = "daily"
):
    try:
        return get_price_trends(
            commodity=commodity,
            district=district,
            granularity=granularity
        )

    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error))

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))