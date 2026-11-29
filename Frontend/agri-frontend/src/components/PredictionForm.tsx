
import type { PriceInput } from "../types/prediction";

type NumericField = Exclude<
  keyof PriceInput,
  "State" | "District" | "Commodity"
>;

type FieldConfig = {
  key: NumericField;
  label: string;
  min?: number;
  max?: number;
  step?: number;
};

const fields: FieldConfig[] = [
  {
    key: "Production_Tonnes",
    label: "Production (Tonnes)",
    min: 0,
  },
  {
    key: "Yield_Kg_Per_Hectare",
    label: "Yield (kg/hectare)",
    min: 0,
  },
  {
    key: "Rainfall",
    label: "Rainfall",
    min: 0,
  },
  {
    key: "Temperature",
    label: "Temperature",
  },
  {
    key: "Crop_Loss_Pct",
    label: "Crop Loss (%)",
    min: 0,
    max: 100,
  },
  {
    key: "Available_Stock",
    label: "Available Stock",
    min: 0,
  },
  {
    key: "Supply_Change_Pct",
    label: "Supply Change (%)",
  },
  {
    key: "Market_Arrivals",
    label: "Market Arrivals",
    min: 0,
  },
  {
    key: "Price_Lag_1",
    label: "Previous Price (Lag 1)",
    min: 0,
  },
  {
    key: "Price_Lag_2",
    label: "Previous Price (Lag 2)",
    min: 0,
  },
  {
    key: "Price_MA_3",
    label: "3-period Moving Average",
    min: 0,
  },
  {
    key: "Month",
    label: "Month",
    min: 1,
    max: 12,
    step: 1,
  },
  {
    key: "Day_of_Year",
    label: "Day of Year",
    min: 1,
    max: 366,
    step: 1,
  },
];

export const defaultPriceInput: PriceInput = {
  State: "Telangana",
  District: "Siddipet",
  Commodity: "Onion",

  Production_Tonnes: 1000,
  Yield_Kg_Per_Hectare: 12000,

  Rainfall: 100,
  Temperature: 28,
  Crop_Loss_Pct: 5,

  Available_Stock: 500,
  Supply_Change_Pct: 0,
  Market_Arrivals: 200,

  Price_Lag_1: 2500,
  Price_Lag_2: 2400,
  Price_MA_3: 2450,

  Month: 6,
  Day_of_Year: 160,
};

interface Props {
  value: PriceInput;
  onChange: (value: PriceInput) => void;
  disabled?: boolean;
}

export default function PredictionForm({
  value,
  onChange,
  disabled = false,
}: Props) {
  function update<K extends keyof PriceInput>(
    key: K,
    newValue: PriceInput[K]
  ) {
    onChange({
      ...value,
      [key]: newValue,
    });
  }

  return (
    <fieldset
      className="prediction-fieldset"
      disabled={disabled}
    >
      <h3>Commodity and location</h3>

      <div className="prediction-input-grid">
        <label>
          State
          <input
            value={value.State}
            onChange={(e) =>
              update("State", e.target.value)
            }
            required
          />
        </label>

        <label>
          District
          <input
            list="prediction-districts"
            value={value.District}
            onChange={(e) =>
              update("District", e.target.value)
            }
            required
          />

          <datalist id="prediction-districts">
            {[
              "Siddipet",
              "Hyderabad",
              "Warangal",
              "Karimnagar",
              "Nizamabad",
              "Khammam",
              "Nalgonda",
              "Adilabad",
            ].map((district) => (
              <option
                key={district}
                value={district}
              />
            ))}
          </datalist>
        </label>

        <label>
          Commodity
          <input
            list="prediction-commodities"
            value={value.Commodity}
            onChange={(e) =>
              update("Commodity", e.target.value)
            }
            required
          />

          <datalist id="prediction-commodities">
            {[
              "Onion",
              "Potato",
              "Tomato",
              "Green Chilli",
              "Brinjal",
              "Cabbage",
              "Cauliflower",
            ].map((crop) => (
              <option key={crop} value={crop} />
            ))}
          </datalist>
        </label>
      </div>

      <details className="advanced-inputs" open>
        <summary>Agricultural input parameters</summary>

        <p className="muted">
          Pre-filled values are illustrative demonstration
          inputs, not current agricultural observations.
        </p>

        <div className="prediction-input-grid">
          {fields.map((field) => (
            <label key={field.key}>
              {field.label}

              <input
                type="number"
                min={field.min}
                max={field.max}
                step={field.step ?? "any"}
                value={
                  Number.isNaN(value[field.key])
                    ? ""
                    : value[field.key]
                }
                onChange={(e) =>
                  update(
                    field.key,
                    e.target.valueAsNumber
                  )
                }
                required
              />
            </label>
          ))}
        </div>
      </details>
    </fieldset>
  );
}
