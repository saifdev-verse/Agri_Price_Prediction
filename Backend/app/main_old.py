# from fastapi import FastAPI

# app=FastAPI()

# @app.get("/")
# async def root():
#     return{"hello"}
# @app.get("/health")
# async def health():
#     return {"health chech of app "}

from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel, Field
from typing import Optional
from fastapi.middleware.cors import CORSMiddleware



app = FastAPI(
    title="Agri Price Intelligence API",
    description="Telangana food price analysis platform",
    version="1.0.0",
)

# -------------------------------------------------------------------
# Temporary sample data.
# Replace these lists/dictionaries with MySQL queries and real datasets.
# -------------------------------------------------------------------

COMMODITIES = [
    {"id": 1, "name": "Onion", "unit": "quintal"},
    {"id": 2, "name": "Potato", "unit": "quintal"},
    {"id": 3, "name": "Tomato", "unit": "quintal"},
]

DISTRICTS = [
    "Adilabad", "Bhadradri Kothagudem", "Hanumakonda", "Hyderabad",
    "Jagtial", "Jangaon", "Jayashankar Bhupalpally", "Jogulamba Gadwal",
    "Kamareddy", "Karimnagar", "Khammam", "Komaram Bheem Asifabad",
    "Mahabubabad", "Mahabubnagar", "Mancherial", "Medak",
    "Medchal-Malkajgiri", "Mulugu", "Nagarkurnool", "Nalgonda",
    "Narayanpet", "Nirmal", "Nizamabad", "Peddapalli",
    "Rajanna Sircilla", "Rangareddy", "Sangareddy", "Siddipet",
    "Suryapet", "Vikarabad", "Wanaparthy", "Warangal", "Yadadri Bhuvanagiri",
]

# Illustrative records only; not live market prices.
MARKETS = [
    {"id": 1, "name": "Bowenpally", "district": "Hyderabad"},
    {"id": 2, "name": "Gaddiannaram", "district": "Hyderabad"},
    {"id": 3, "name": "Warangal", "district": "Warangal"},
]

PRICE_RECORDS = [
    {
        "commodity": "Onion",
        "market": "Bowenpally",
        "district": "Hyderabad",
        "date": "2026-11-28",
        "min_price": 3000,
        "max_price": 4000,
        "modal_price": 3500,
        "unit": "INR/quintal",
        "source": "sample data - replace with verified source",
    },
    {
        "commodity": "Potato",
        "market": "Warangal",
        "district": "Warangal",
        "date": "2026-11-28",
        "min_price": 1700,
        "max_price": 3000,
        "modal_price": 2300,
        "unit": "INR/quintal",
        "source": "sample data - replace with verified source",
    },
    {
        "commodity": "Tomato",
        "market": "Gaddiannaram",
        "district": "Hyderabad",
        "date": "2026-11-28",
        "min_price": 1500,
        "max_price": 3400,
        "modal_price": 2500,
        "unit": "INR/quintal",
        "source": "sample data - replace with verified source",
    },
]


# -------------------------------------------------------------------
# Request models for POST endpoints
# -------------------------------------------------------------------

class HouseholdItem(BaseModel):
    commodity: str
    quantity_kg: float = Field(gt=0)
    price_per_kg: float = Field(ge=0)
    change_percent: float = 0


class HouseholdSimulationRequest(BaseModel):
    items: list[HouseholdItem]


class InterventionSimulationRequest(BaseModel):
    baseline_price: float = Field(gt=0, description="Baseline price in INR per unit")
    storage_loss_percent: float = Field(default=0, ge=0, le=100)
    transport_cost_percent: float = Field(default=0, ge=0, le=100)
    distribution_efficiency_percent: float = Field(default=100, ge=0, le=100)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# -------------------------------------------------------------------
# GET endpoints
# -------------------------------------------------------------------

@app.get("/health", tags=["General"], summary="Check backend status")
def health():
    return {"status": "healthy", "message": "Agri Price Intelligence API is running"}


@app.get("/commodities", tags=["Reference Data"], summary="List three commodities")
def get_commodities():
    return {"count": len(COMMODITIES), "commodities": COMMODITIES}


@app.get("/districts", tags=["Reference Data"], summary="List Telangana districts")
def get_districts():
    return {"count": len(DISTRICTS), "districts": DISTRICTS}


@app.get("/markets", tags=["Reference Data"], summary="List markets, optionally filtered by district")
def get_markets(district: Optional[str] = Query(default=None)):
    results = MARKETS
    if district:
        results = [
            market for market in MARKETS
            if market["district"].casefold() == district.casefold()
        ]
    return {"count": len(results), "markets": results}


@app.get("/prices", tags=["Prices"], summary="Retrieve historical prices")
def get_prices(
    commodity: Optional[str] = Query(default=None),
    district: Optional[str] = Query(default=None),
    market: Optional[str] = Query(default=None),
    start_date: Optional[str] = Query(default=None, description="YYYY-MM-DD"),
    end_date: Optional[str] = Query(default=None, description="YYYY-MM-DD"),
):
    results = PRICE_RECORDS

    if commodity:
        results = [r for r in results if r["commodity"].casefold() == commodity.casefold()]
    if district:
        results = [r for r in results if r["district"].casefold() == district.casefold()]
    if market:
        results = [r for r in results if r["market"].casefold() == market.casefold()]
    if start_date:
        results = [r for r in results if r["date"] >= start_date]
    if end_date:
        results = [r for r in results if r["date"] <= end_date]

    return {
        "count": len(results),
        "note": "Illustrative sample data only; connect this endpoint to verified historical records.",
        "prices": results,
    }


@app.get("/prices/compare", tags=["Prices"], summary="Compare commodity or market prices")
def compare_prices(
    commodity: Optional[str] = Query(default=None),
    district: Optional[str] = Query(default=None),
):
    results = PRICE_RECORDS
    if commodity:
        results = [r for r in results if r["commodity"].casefold() == commodity.casefold()]
    if district:
        results = [r for r in results if r["district"].casefold() == district.casefold()]

    return {"count": len(results), "comparison": results}


@app.get("/weather", tags=["Weather"], summary="Retrieve district weather")
def get_weather(district: Optional[str] = Query(default=None)):
    # Replace with verified IMD or other appropriately licensed weather observations.
    if district and district not in DISTRICTS:
        raise HTTPException(status_code=404, detail="District not found")
    return {
        "district": district or "Telangana",
        "records": [],
        "message": "Weather data source is not connected yet.",
    }


@app.get("/analysis/drivers", tags=["Analysis"], summary="Inflation driver analysis")
def analyze_drivers(commodity: Optional[str] = Query(default=None)):
    return {
        "commodity": commodity,
        "drivers": [],
        "message": "Driver analysis will be supplied by the analysis module after validated data is available.",
        "caution": "Correlation or regression associations do not by themselves prove causation.",
    }


@app.get("/forecast", tags=["Forecast"], summary="Retrieve seven-day forecast")
def get_forecast(
    commodity: str = Query(..., description="Onion, Potato, or Tomato"),
    market: Optional[str] = Query(default=None),
):
    if commodity.casefold() not in {c["name"].casefold() for c in COMMODITIES}:
        raise HTTPException(status_code=404, detail="Commodity not supported")
    return {
        "commodity": commodity,
        "market": market,
        "forecast_days": 7,
        "forecasts": [],
        "message": "Forecast model is not connected yet.",
    }


@app.get("/alerts", tags=["Alerts"], summary="Retrieve price alerts")
def get_alerts(
    commodity: Optional[str] = Query(default=None),
    district: Optional[str] = Query(default=None),
):
    return {
        "filters": {"commodity": commodity, "district": district},
        "count": 0,
        "alerts": [],
        "message": "Alert generation is not connected yet.",
    }


# -------------------------------------------------------------------
# POST endpoints
# -------------------------------------------------------------------

@app.post("/simulate/household", tags=["Simulators"], summary="Calculate household expenditure")
def simulate_household(request: HouseholdSimulationRequest):
    results = []
    baseline_total = 0.0
    scenario_total = 0.0

    for item in request.items:
        baseline_cost = item.quantity_kg * item.price_per_kg
        scenario_price = item.price_per_kg * (1 + item.change_percent / 100)
        scenario_cost = item.quantity_kg * scenario_price

        baseline_total += baseline_cost
        scenario_total += scenario_cost
        results.append({
            "commodity": item.commodity,
            "baseline_cost": round(baseline_cost, 2),
            "change_percent": item.change_percent,
            "scenario_cost": round(scenario_cost, 2),
        })

    return {
        "items": results,
        "baseline_total": round(baseline_total, 2),
        "scenario_total": round(scenario_total, 2),
        "difference": round(scenario_total - baseline_total, 2),
        "currency": "INR",
    }


@app.post("/simulate/intervention", tags=["Simulators"], summary="Calculate intervention scenarios")
def simulate_intervention(request: InterventionSimulationRequest):
    # This is a transparent illustrative calculation, not an economic prediction.
    effective_loss = request.storage_loss_percent / 100
    effective_transport = request.transport_cost_percent / 100
    efficiency = request.distribution_efficiency_percent / 100

    # Illustrative adjustment: lower losses and higher efficiency reduce the
    # assumed price pressure; transport cost increases it. Tune this model
    # with documented assumptions and validated data before real-world use.
    estimated_price = request.baseline_price * (
        1 + effective_loss + effective_transport - (efficiency * 0.05)
    )

    return {
        "baseline_price": request.baseline_price,
        "estimated_scenario_price": round(max(0, estimated_price), 2),
        "assumptions": {
            "storage_loss_percent": request.storage_loss_percent,
            "transport_cost_percent": request.transport_cost_percent,
            "distribution_efficiency_percent": request.distribution_efficiency_percent,
        },
        "warning": "Illustrative scenario only; this formula is not a validated market-price model.",
    }


# Run from the backend directory:
# uvicorn app.main:app --reload
