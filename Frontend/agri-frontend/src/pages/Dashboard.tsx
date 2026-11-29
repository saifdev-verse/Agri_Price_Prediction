
import { Link } from "react-router-dom";
import {
  Wheat,
  MapPin,
  Brain,
  Database,
  ArrowRight,
  ChartNoAxesCombined,
  SlidersHorizontal,
  ChartLine,
} from "lucide-react";

import PriceChart from "../components/PriceChart";
import { demoPrices } from "../services/api";

const stats = [
  {
    title: "Dataset Commodities",
    value: "11",
    Icon: Wheat,
    detail: "Agricultural commodities",
  },
  {
    title: "Dataset Districts",
    value: "16",
    Icon: MapPin,
    detail: "Telangana coverage",
  },
  {
    title: "Prediction Engine",
    value: "Agri Predict",
    Icon: Brain,
    detail: "Combined AI model",
  },
  {
    title: "Data Source",
    value: "Web Scraped",
    Icon: Database,
    detail: "Demonstration dataset",
  },
];

const tools = [
  {
    title: "Inflation Drivers",
    description: "Explore factors associated with price changes.",
    path: "/drivers",
    Icon: ChartNoAxesCombined,
  },
  {
    title: "Price Prediction",
    description: "Estimate prices using the AI prediction engine.",
    path: "/predict",
    Icon: Brain,
  },
  {
    title: "Scenario Simulator",
    description: "Explore hypothetical agricultural conditions.",
    path: "/scenario",
    Icon: SlidersHorizontal,
  },
  {
    title: "Price Explorer",
    description: "Compare commodity and district prices.",
    path: "/explorer",
    Icon: ChartLine,
  },
];

export default function Dashboard() {
  const commodities = [
    ...new Set(demoPrices.map((p) => p.commodity)),
  ];

  return (
    <main className="dashboard-page">
      <div className="page-heading">
        <span className="eyebrow">
          TELANGANA / MARKET INTELLIGENCE
        </span>

        <h1>Market Overview</h1>

        <p className="muted">
          Explore agricultural commodity prices,
          market conditions and AI-powered insights.
        </p>
      </div>

      {/* <div className="data-banner">
        <Database size={20} />
        Synthetic demonstration data — not live market prices.
      </div> */}

      <section className="dashboard-stats">
        {stats.map(({ title, value, Icon, detail }) => (
          <article className="metric-card" key={title}>
            <div className="metric-top">
              <small>{title}</small>
              <Icon size={23} />
            </div>

            <h2>{value}</h2>
            <p>{detail}</p>
          </article>
        ))}
      </section>

      <article className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h2>Commodity price comparison</h2>
            <p className="muted">
               Market observations · INR/kg
            </p>
          </div>

          <Link className="text-link" to="/explorer">
            View details <ArrowRight size={16} />
          </Link>
        </div>

        <PriceChart prices={demoPrices} />
      </article>

      <section>
        <div className="panel-heading">
          <div>
            <h2>Explore commodities</h2>
            <p className="muted">
              Available frontend sample records
            </p>
          </div>
        </div>

        <div className="commodity-grid">
          {commodities.map((commodity) => {
            const records = demoPrices.filter(
              (p) => p.commodity === commodity
            );

            const average =
              records.reduce(
                (sum, p) => sum + p.modal_price,
                0
              ) / records.length;

            return (
              <Link
                to={`/explorer?commodity=${encodeURIComponent(
                  commodity
                )}`}
                className="commodity-card"
                key={commodity}
              >
                <div className="crop-image">
                  <img
                    src={`/images/${commodity.toLowerCase()}.png`}
                    alt={commodity}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                  <Wheat size={48} />
                </div>

                <div className="commodity-content">
                  <small> MODAL PRICE</small>
                  <h3>{commodity}</h3>
                  <h2>₹{average.toFixed(2)}/kg</h2>

                  <span className="text-link">
                    Explore prices <ArrowRight size={16} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="dashboard-tools">
        <h2>Intelligence tools</h2>

        <div className="module-grid">
          {tools.map(({ title, description, path, Icon }) => (
            <Link
              className="module-card"
              to={path}
              key={title}
            >
              <div className="module-icon">
                <Icon size={25} />
              </div>

              <h3>{title}</h3>
              <p>{description}</p>

              <span className="module-link">
                Open module <ArrowRight size={16} />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
