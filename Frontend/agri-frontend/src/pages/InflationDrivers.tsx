
import { useEffect, useState } from "react";
import {
  Wheat,
  CloudRain,
  Thermometer,
  Warehouse,
  Truck,
  Leaf,
  RefreshCw,
  ChartNoAxesCombined,
  Info,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";

import { fetchDriverAnalysis } from "../services/api";

type DataRecord = Record<string, unknown>;

type ChartItem = {
  name: string;
  value: number;
};

const factors = [
  {
    Icon: Wheat,
    title: "Production",
    description: "Quantity of crops produced.",
  },
  {
    Icon: CloudRain,
    title: "Rainfall",
    description: "Water availability and weather conditions.",
  },
  {
    Icon: Thermometer,
    title: "Temperature",
    description: "Temperature-related growing conditions.",
  },
  {
    Icon: Warehouse,
    title: "Available Stock",
    description: "Quantity available in storage.",
  },
  {
    Icon: Truck,
    title: "Market Arrivals",
    description: "Quantity reaching agricultural markets.",
  },
  {
    Icon: Leaf,
    title: "Crop Loss",
    description: "Estimated losses during crop production.",
  },
];

function asRecord(value: unknown): DataRecord {
  return value &&
    typeof value === "object" &&
    !Array.isArray(value)
    ? (value as DataRecord)
    : {};
}

function formatName(name: string) {
  return name.replace(/_/g, " ");
}

function toChartData(value: unknown): ChartItem[] {
  if (Array.isArray(value)) {
    return value.flatMap((item) => {
      const row = asRecord(item);

      const name =
        row.feature ??
        row.Feature ??
        row.factor ??
        row.Factor ??
        row.name ??
        row.driver;

      const score =
        row.importance ??
        row.Importance ??
        row.correlation ??
        row.Correlation ??
        row.value ??
        row.score;

      if (
        typeof name === "string" &&
        typeof score === "number" &&
        Number.isFinite(score)
      ) {
        return [{ name: formatName(name), value: score }];
      }

      return [];
    });
  }

  return Object.entries(asRecord(value))
    .filter(
      ([, score]) =>
        typeof score === "number" &&
        Number.isFinite(score)
    )
    .map(([name, score]) => ({
      name: formatName(name),
      value: score as number,
    }));
}

export default function InflationDrivers() {
  const [commodity, setCommodity] = useState("All");
  const [data, setData] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");
    setData(null);

    fetchDriverAnalysis(
      commodity,
      controller.signal
    )
      .then((result) => {
        if (!controller.signal.aborted) {
          setData(result);
        }
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to connect to the analysis API."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [commodity, refresh]);

  const response = asRecord(data);
  const payload = asRecord(response.data ?? data);
  const analysisPending =
  Array.isArray(payload.drivers) &&
  payload.drivers.length === 0;

const analysisMessage =
  typeof payload.message === "string"
    ? payload.message
    : "Analysis data is currently unavailable.";

  const importance = toChartData(
    payload.overall_feature_importance ??
      payload.feature_importance ??
      payload.overall_importance ??
      payload.importance
  )
    .filter((item) => item.value >= 0)
    .sort((a, b) => b.value - a.value);

  const correlationSource =
    payload.commodity_wise_correlations ??
    payload.commodity_correlations ??
    payload.correlations ??
    payload.correlation;

  const correlationGroups = asRecord(correlationSource);

  const detectedCommodities = Object.entries(
    correlationGroups
  )
    .filter(([, value]) => toChartData(value).length > 0)
    .map(([name]) => name);

  const commodities = [
    ...new Set([
      "Onion",
      "Potato",
      "Tomato",
      "Cauliflower",
      "Green Chilli",
      "Brinjal",
      "Cabbage",
      "Carrot",
      "Ground Nut",
      "Paddy",
      ...detectedCommodities,
      commodity,
    ]),
  ].filter((name) => name !== "All");

  const groupedCorrelations = Object.entries(
    correlationGroups
  )
    .map(([name, values]) => ({
      name,
      values: toChartData(values).filter(
        (item) => Math.abs(item.value) <= 1
      ),
    }))
    .filter((group) => group.values.length > 0);

  const directCorrelations = toChartData(
    correlationSource
  ).filter((item) => Math.abs(item.value) <= 1);

  const visibleGroups =
    groupedCorrelations.length > 0
      ? groupedCorrelations.filter(
          (group) =>
            commodity === "All" ||
            group.name.toLowerCase() ===
              commodity.toLowerCase()
        )
      : directCorrelations.length > 0
        ? [
            {
              name:
                commodity === "All"
                  ? "Returned correlations"
                  : commodity,
              values: directCorrelations,
            },
          ]
        : [];

  return (
    <main className="dashboard-page">
      <div className="page-heading">
        <span className="eyebrow">
          AGRICULTURAL ECONOMICS / DRIVER ANALYSIS
        </span>

        <h1>What drives food prices?</h1>

        <p className="muted">
          Understand how agricultural conditions are
          associated with commodity price movements.
        </p>
      </div>

     

      <section className="driver-factor-grid">
        {factors.map(({ Icon, title, description }) => (
          <article className="driver-factor" key={title}>
            <div className="module-icon">
              <Icon size={25} />
            </div>

            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </section>

      <article className="dashboard-panel">
        <div className="panel-heading">
          <h2>
            <ChartNoAxesCombined size={22} />
            Analysis controls
          </h2>

          <button
            className="outline-button"
            disabled={loading}
            onClick={() => setRefresh((n) => n + 1)}
          >
            <RefreshCw size={16} />
            Refresh analysis
          </button>
        </div>

        <div className="driver-controls">
          <label>
            Select commodity
            <select
              value={commodity}
              onChange={(e) =>
                setCommodity(e.target.value)
              }
            >
              <option value="All">All commodities</option>

              {commodities.map((crop) => (
                <option key={crop}>{crop}</option>
              ))}
            </select>
          </label>
        </div>
      </article>

      {loading && (
        <article className="analysis-loading" role="status">
          <div className="loading-spinner" />
          <h3>Loading driver analysis...</h3>
          <p>Retrieving results from the analysis API.</p>
        </article>
      )}

      {error && (
        <article className="analysis-error" role="alert">
          <h3>Unable to load analysis</h3>
          <p>{error}</p>

          <button
            onClick={() => setRefresh((n) => n + 1)}
          >
            Try again
          </button>
        </article>
      )}

    {!loading && !error && data !== null && analysisPending && (
  <article className="dashboard-panel">
    <div className="analysis-pending">
      <ChartNoAxesCombined size={48} />

      <h2>Analysis data pending</h2>

      <p>{analysisMessage}</p>

      <span className="connection-status">
        API connected successfully
      </span>

      <button
        onClick={() => setRefresh((n) => n + 1)}
      >
        <RefreshCw size={16} />
        Refresh analysis
      </button>
    </div>
  </article>
)}

{!loading && !error && data !== null && !analysisPending && (
        <>
          <article className="dashboard-panel">
            <h2>Overall feature importance</h2>

            <p className="muted">
              Relative importance of input features
              in the model results returned by the API.
            </p>

            {importance.length > 0 ? (
              <div
                style={{
                  width: "100%",
                  height: Math.max(
                    320,
                    importance.length * 42
                  ),
                }}
              >
                <ResponsiveContainer>
                  <BarChart
                    data={importance}
                    layout="vertical"
                    margin={{
                      top: 10,
                      right: 25,
                      left: 20,
                      bottom: 10,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />

                    <XAxis type="number" />

                    <YAxis
                      type="category"
                      dataKey="name"
                      width={155}
                      tick={{ fontSize: 12 }}
                    />

                    <Tooltip />

                    <Bar
                      dataKey="value"
                      name="Feature importance"
                      fill="#28764b"
                      radius={[0, 5, 5, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="empty-state">
                No compatible feature importance values
                were found in this response.
                Check the API response below.
              </div>
            )}
          </article>

          <article className="dashboard-panel">
            <h2>Commodity-wise correlations</h2>

            <p className="muted">
              Correlation values range from -1 to +1.
              They do not establish causation.
            </p>

            <div className="correlation-legend">
              <span>
                <i style={{ background: "#c48743" }} />
                Negative correlation
              </span>

              <span>
                <i style={{ background: "#28764b" }} />
                Positive correlation
              </span>
            </div>

            {visibleGroups.length > 0 ? (
              visibleGroups.map((group) => (
                <section
                  className="correlation-section"
                  key={group.name}
                >
                  <h3>{group.name}</h3>

                  <div
                    style={{
                      width: "100%",
                      height: Math.max(
                        280,
                        group.values.length * 40
                      ),
                    }}
                  >
                    <ResponsiveContainer>
                      <BarChart
                        data={group.values}
                        layout="vertical"
                        margin={{ right: 25 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />

                        <XAxis
                          type="number"
                          domain={[-1, 1]}
                        />

                        <YAxis
                          type="category"
                          dataKey="name"
                          width={155}
                          tick={{ fontSize: 12 }}
                        />

                        <Tooltip />

                        <ReferenceLine
                          x={0}
                          stroke="#647568"
                        />

                        <Bar
                          dataKey="value"
                          name="Correlation"
                        >
                          {group.values.map((item) => (
                            <Cell
                              key={item.name}
                              fill={
                                item.value >= 0
                                  ? "#28764b"
                                  : "#c48743"
                              }
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </section>
              ))
            ) : (
              <div className="empty-state">
                No compatible correlation values were
                found for this selection.
              </div>
            )}
          </article>

          <article className="dashboard-panel">
            <h2>Understanding the analysis</h2>

            <div className="grid">
              <div className="insight-card">
                <h3>Positive correlation</h3>
                <p>
                  Higher values of a factor are associated
                  with higher commodity prices.
                </p>
              </div>

              <div className="insight-card">
                <h3>Negative correlation</h3>
                <p>
                  Higher values of a factor are associated
                  with lower commodity prices.
                </p>
              </div>

              <div className="insight-card">
                <h3>Feature importance</h3>
                <p>
                  Indicates how useful an input feature
                  is to the prediction model.
                </p>
              </div>
            </div>
          </article>

          <article className="dashboard-panel">
            <details>
              <summary>View original API response</summary>

              <pre className="api-response">
                {JSON.stringify(data, null, 2)}
              </pre>
            </details>
          </article>
        </>
      )}
    </main>
  );
}
