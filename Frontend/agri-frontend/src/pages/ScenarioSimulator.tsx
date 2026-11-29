
import { useState } from "react";
import type { FormEvent } from "react";

import {
  Wheat,
  Warehouse,
  CloudRain,
  SlidersHorizontal,
  RotateCcw,
  TrendingUp,
  TrendingDown,
  Brain,
  Info,
  CheckCircle2,
  ChartNoAxesCombined,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

import PredictionForm, {
  defaultPriceInput,
} from "../components/PredictionForm";

import { simulateScenario } from "../services/api";

import type {
  PriceInput,
  ScenarioRequest,
} from "../types/prediction";

function formatPrice(value: number) {
  return value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function readNumber(...values: unknown[]) {
  for (const value of values) {
    if (
      typeof value === "number" &&
      Number.isFinite(value)
    ) {
      return value;
    }
  }

  return null;
}

interface SliderProps {
  label: string;
  description: string;
  value: number;
  onChange: (value: number) => void;
  Icon: typeof Wheat;
  disabled?: boolean;
}

function ScenarioSlider({
  label,
  description,
  value,
  onChange,
  Icon,
  disabled,
}: SliderProps) {
  return (
    <div className="scenario-slider-card">
      <div className="scenario-slider-heading">
        <div className="scenario-slider-icon">
          <Icon size={26} />
        </div>

        <div>
          <h3>{label}</h3>
          <p>{description}</p>
        </div>

        <strong>{value}%</strong>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={value}
        aria-label={label}
        disabled={disabled}
        onChange={(e) =>
          onChange(Number(e.target.value))
        }
      />

      <div className="scenario-range-labels">
        <span>0%</span>
        <span>25%</span>
        <span>50%</span>
        <span>75%</span>
        <span>100%</span>
      </div>
    </div>
  );
}

export default function ScenarioSimulator() {
  const [input, setInput] = useState<PriceInput>({
    ...defaultPriceInput,
  });

  const [productionDrop, setProductionDrop] =
    useState(0);

  const [stockDrop, setStockDrop] = useState(0);

  const [rainfallDrop, setRainfallDrop] =
    useState(0);

  const [result, setResult] = useState<
    Record<string, unknown> | null
  >(null);

  const [submitted, setSubmitted] =
    useState<ScenarioRequest | null>(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  async function handleSimulation(e: FormEvent) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    const request: ScenarioRequest = {
      input_data: { ...input },
      production_drop: productionDrop,
      stock_drop: stockDrop,
      rainfall_drop: rainfallDrop,
    };

    try {
      const response = await simulateScenario(request);

      setResult(response);
      setSubmitted(request);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to run scenario simulation."
      );
    } finally {
      setLoading(false);
    }
  }

  function resetScenario() {
    setInput({ ...defaultPriceInput });
    setProductionDrop(0);
    setStockDrop(0);
    setRainfallDrop(0);
    setResult(null);
    setSubmitted(null);
    setError("");
  }

  const data = (
    result?.data &&
    typeof result.data === "object"
      ? result.data
      : result
  ) as Record<string, unknown> | null;

  const baseline = readNumber(
    data?.baseline_prediction,
    data?.baseline_price,
    data?.baseline
  );

  const simulated = readNumber(
    data?.scenario_prediction,
    data?.scenario_price,
    data?.simulated_price,
    data?.simulated_prediction,
    data?.scenario
  );

  const difference =
    baseline !== null && simulated !== null
      ? simulated - baseline
      : null;

  const percentage =
    difference !== null &&
    baseline !== null &&
    baseline !== 0
      ? (difference / baseline) * 100
      : null;

  const hasResults =
    baseline !== null && simulated !== null;

  const modelName =
    typeof data?.model === "string"
      ? data.model
      : " Agri Predict ";

  const chartData = hasResults
    ? [
        {
          name: "Baseline",
          price: baseline,
          color: "#a8c69a",
        },
        {
          name: "Simulated",
          price: simulated,
          color: "#226442",
        },
      ]
    : [];

  return (
    <main className="dashboard-page">

      <div className="page-heading">
        <span className="eyebrow">
          AGRICULTURAL ECONOMICS / WHAT-IF ANALYSIS
        </span>

        <h1>Scenario Simulator</h1>

        <p className="muted">
          Explore how changes in production, available
          stock and rainfall could influence commodity
          prices.
        </p>
      </div>

      <div className="scenario-hero">
        <SlidersHorizontal size={38} />

        <div>
          <h2>What happens if supply changes?</h2>
          <p>
            Simulate agricultural disruptions and compare
            the predicted price against baseline
            conditions.
          </p>
        </div>
      </div>

      <div className="scenario-layout">

        <article className="dashboard-panel">

          <div className="panel-heading">
            <h2>Configure scenario</h2>

            <button
              type="button"
              className="outline-button"
              onClick={resetScenario}
              disabled={loading}
            >
              <RotateCcw size={16} />
              Reset
            </button>
          </div>

          <form onSubmit={handleSimulation}>

            <details className="scenario-base-inputs">
              <summary>
                Baseline agricultural parameters
              </summary>

              <PredictionForm
                value={input}
                onChange={setInput}
                disabled={loading}
              />
            </details>

            <div className="scenario-selection">
              <span>Selected commodity</span>
              <strong>{input.Commodity}</strong>

              <span>Selected district</span>
              <strong>{input.District}</strong>
            </div>

            <h3 className="scenario-section-title">
              Adjust agricultural conditions
            </h3>

            <ScenarioSlider
              label="Production reduction"
              description="Decrease in crop production"
              value={productionDrop}
              onChange={setProductionDrop}
              Icon={Wheat}
              disabled={loading}
            />

            <ScenarioSlider
              label="Stock reduction"
              description="Decrease in available stock"
              value={stockDrop}
              onChange={setStockDrop}
              Icon={Warehouse}
              disabled={loading}
            />

            <ScenarioSlider
              label="Rainfall reduction"
              description="Decrease in rainfall"
              value={rainfallDrop}
              onChange={setRainfallDrop}
              Icon={CloudRain}
              disabled={loading}
            />

            <button
              className="predict-button"
              type="submit"
              disabled={loading}
            >
              <Brain size={20} />

              {loading
                ? "Running AI simulation..."
                : "Run AI Simulation"}
            </button>

          </form>

        </article>

        <div className="scenario-results">

          <article className="dashboard-panel">

            <h2>Price impact analysis</h2>

            {loading ? (
              <div className="prediction-empty" role="status">
                <Brain size={48} />
                <h3>Analyzing scenario...</h3>
                <p>
                   Agri Predict  is processing the modified
                  agricultural conditions.
                </p>
              </div>
            ) : error ? (
              <div className="analysis-error" role="alert">
                <h3>Simulation unavailable</h3>
                <p>{error}</p>
              </div>
            ) : result && hasResults ? (
              <>

                <div className="prediction-success-label">
                  <CheckCircle2 size={18} />
                  Simulation completed
                </div>

                <p className="muted">
                  {submitted?.input_data.Commodity}
                  {" · "}
                  {submitted?.input_data.District}
                  {" · "}
                  {modelName}
                </p>

                <div className="scenario-price-grid">

                  <div className="scenario-price-stat">
                    <span>Baseline price</span>
                    <strong>{formatPrice(baseline)}</strong>
                    <small>Original conditions</small>
                  </div>

                  <div className="scenario-price-stat featured">
                    <span>Simulated price</span>
                    <strong>{formatPrice(simulated)}</strong>
                    <small>Modified conditions</small>
                  </div>

                  <div className="scenario-price-stat">
                    <span>Price difference</span>

                    <strong>
                      {difference !== null
                        ? `${difference > 0 ? "+" : ""}${formatPrice(difference)}`
                        : "—"}
                    </strong>
                  </div>

                  <div className="scenario-price-stat">
                    <span>Percentage change</span>

                    <strong>
                      {percentage !== null
                        ? `${percentage > 0 ? "+" : ""}${percentage.toFixed(2)}%`
                        : "—"}
                    </strong>
                  </div>

                </div>

                <div className="scenario-impact-message">

                  {difference !== null &&
                  difference > 0 ? (
                    <TrendingUp size={30} />
                  ) : difference !== null &&
                    difference < 0 ? (
                    <TrendingDown size={30} />
                  ) : (
                    <ChartNoAxesCombined size={30} />
                  )}

                  <div>
                    <strong>
                      {difference !== null &&
                      difference > 0
                        ? "Potential price increase"
                        : difference !== null &&
                          difference < 0
                        ? "Potential price decrease"
                        : "No predicted price change"}
                    </strong>

                    <p>
                      Under the selected conditions,
                      the AI model estimates
                      {difference !== null &&
                      difference > 0
                        ? " a higher price."
                        : difference !== null &&
                          difference < 0
                        ? " a lower price."
                        : " no change in price."}
                    </p>
                  </div>

                </div>

                <h3>Baseline vs. simulated price</h3>

                <div className="scenario-chart">
                  <ResponsiveContainer
                    width="100%"
                    height={280}
                  >
                    <BarChart data={chartData}>

                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#dce5d7"
                      />

                      <XAxis dataKey="name" />

                      <YAxis
                        width={75}
                        domain={[0, "auto"]}
                      />

                      <Tooltip
                        formatter={(value) =>
                          typeof value === "number"
                            ? formatPrice(value)
                            : String(value)
                        }
                      />

                      <Bar
                        dataKey="price"
                        name="Predicted price"
                        radius={[8, 8, 0, 0]}
                        maxBarSize={90}
                      >
                        {chartData.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={entry.color}
                          />
                        ))}
                      </Bar>

                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <h3>Applied scenario conditions</h3>

                <div className="scenario-applied-grid">

                  <div>
                    <Wheat size={22} />
                    <span>Production</span>
                    <strong>
                      −{submitted?.production_drop}%
                    </strong>
                  </div>

                  <div>
                    <Warehouse size={22} />
                    <span>Stock</span>
                    <strong>
                      −{submitted?.stock_drop}%
                    </strong>
                  </div>

                  <div>
                    <CloudRain size={22} />
                    <span>Rainfall</span>
                    <strong>
                      −{submitted?.rainfall_drop}%
                    </strong>
                  </div>

                </div>

              </>
            ) : result ? (
              <div className="analysis-error">
                <h3>Response format requires verification</h3>

                <p>
                  The API responded, but the baseline
                  or simulated price could not be identified.
                </p>

                <details>
                  <summary>Developer diagnostics</summary>

                  <pre className="api-response">
                    {JSON.stringify(result, null, 2)}
                  </pre>
                </details>
              </div>
            ) : (
              <div className="prediction-empty">
                <ChartNoAxesCombined size={56} />

                <h3>Ready to simulate</h3>

                <p>
                  Adjust the agricultural conditions
                  and run the simulation to see the
                  potential impact on commodity prices.
                </p>
              </div>
            )}

          </article>

          <article className="dashboard-panel">
            <h3>How does simulation work?</h3>

            <div className="prediction-process">
              <span>01 — Establish baseline conditions</span>
              <span>02 — Apply agricultural disruptions</span>
              <span>03 — Run  Agri Predict  prediction</span>
              <span>04 — Compare predicted prices</span>
            </div>
          </article>

          <div className="prediction-disclaimer">
            <Info size={20} />

            <p>
              Scenario results are model-based estimates,
              not guaranteed forecasts or proof of
              causal relationships. Price units are
              awaiting confirmation.
            </p>
          </div>

        </div>

      </div>

    </main>
  );
}
