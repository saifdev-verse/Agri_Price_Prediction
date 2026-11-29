
export interface PriceInput {
  State: string;
  District: string;
  Commodity: string;

  Production_Tonnes: number;
  Yield_Kg_Per_Hectare: number;

  Rainfall: number;
  Temperature: number;
  Crop_Loss_Pct: number;

  Available_Stock: number;
  Supply_Change_Pct: number;
  Market_Arrivals: number;

  Price_Lag_1: number;
  Price_Lag_2: number;
  Price_MA_3: number;

  Month: number;
  Day_of_Year: number;
}

export interface ScenarioRequest {
  input_data: PriceInput;
  production_drop: number;
  stock_drop: number;
  rainfall_drop: number;
}
