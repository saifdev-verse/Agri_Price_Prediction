
from pathlib import Path

import pandas as pd


BASE_DIR = Path(__file__).resolve().parents[1]
DATA_PATH = BASE_DIR / "data" / "commodity_price.csv"


def load_price_data():
    if not DATA_PATH.exists():
        raise FileNotFoundError("Commodity price dataset not found.")

    df = pd.read_csv(DATA_PATH)

    required_columns = [
        "State",
        "District",
        "Commodity",
        "Arrival_Date",
        "Min_Price",
        "Max_Price",
        "Modal_Price",
    ]

    missing = [col for col in required_columns if col not in df.columns]

    if missing:
        raise ValueError(f"Missing columns: {missing}")

    df["Arrival_Date"] = pd.to_datetime(
        df["Arrival_Date"], errors="coerce"
    )

    for col in ["Min_Price", "Max_Price", "Modal_Price"]:
        df[col] = pd.to_numeric(df[col], errors="coerce")

    df = df.dropna(
        subset=["Arrival_Date", "Commodity", "District", "Modal_Price"]
    )

    return df


def get_price_trends(
    commodity=None,
    district=None,
    granularity="daily"
):
    if granularity not in ["daily", "monthly"]:
        raise ValueError("Granularity must be daily or monthly.")

    df = load_price_data()

    if commodity:
        df = df[
            df["Commodity"].str.lower() == commodity.strip().lower()
        ]

    if district:
        df = df[
            df["District"].str.lower() == district.strip().lower()
        ]

    if df.empty:
        raise ValueError("No price records found for the selected filters.")

    df["Period"] = df["Arrival_Date"].dt.strftime(
        "%Y-%m" if granularity == "monthly" else "%Y-%m-%d"
    )

    trends = (
        df.groupby(["Period", "Commodity", "District"], as_index=False)
        .agg(
            average_min_price=("Min_Price", "mean"),
            average_max_price=("Max_Price", "mean"),
            average_modal_price=("Modal_Price", "mean"),
            record_count=("Modal_Price", "count"),
        )
        .sort_values("Period")
    )

    results = []

    for (item, area), group in trends.groupby(
        ["Commodity", "District"]
    ):
        group = group.sort_values("Period").reset_index(drop=True)

        first_price = group.iloc[0]["average_modal_price"]
        latest_price = group.iloc[-1]["average_modal_price"]

        if first_price:
            change_pct = (
                (latest_price - first_price) / first_price
            ) * 100
        else:
            change_pct = None

        if change_pct is None:
            direction = "Unavailable"
        elif change_pct > 0.5:
            direction = "Increasing"
        elif change_pct < -0.5:
            direction = "Decreasing"
        else:
            direction = "Stable"

        history = []

        for _, row in group.iterrows():
            history.append({
                "period": row["Period"],
                "average_min_price": round(
                    row["average_min_price"], 2
                ) if pd.notna(row["average_min_price"]) else None,
                "average_max_price": round(
                    row["average_max_price"], 2
                ) if pd.notna(row["average_max_price"]) else None,
                "average_modal_price": round(
                    row["average_modal_price"], 2
                ),
                "record_count": int(row["record_count"]),
            })

        results.append({
            "commodity": item,
            "district": area,
            "first_recorded_price": round(first_price, 2),
            "latest_recorded_price": round(latest_price, 2),
            "change_percentage": round(change_pct, 2)
            if change_pct is not None else None,
            "trend_direction": direction,
            "history": history,
        })

    return {
        "success": True,
        "data_note": (
            "Historical trends from a synthetic demonstration dataset. "
            "Changes describe the available records, not verified market trends."
        ),
        "filters": {
            "commodity": commodity,
            "district": district,
            "granularity": granularity,
        },
        "total_groups": len(results),
        "trends": results,
    }
