
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  ChartNoAxesCombined,
  Brain,
  SlidersHorizontal,
  ChartLine,
  ArrowRight,
} from "lucide-react";

const modules = [
  {
    Icon: LayoutDashboard,
    title: "Dashboard",
    description: "Explore agricultural commodity prices and key market indicators.",
    path: "/dashboard",
  },
  {
    Icon: ChartNoAxesCombined,
    title: "Inflation Drivers",
    description: "Understand relationships between weather, production, supply and prices.",
    path: "/drivers",
  },
  {
    Icon: Brain,
    title: "Price Prediction",
    description: "Estimate commodity prices using our AI-powered prediction engine.",
    path: "/predict",
  },
  {
    Icon: SlidersHorizontal,
    title: "Scenario Simulator",
    description: "Explore how changes in production, stock and rainfall affect predicted prices.",
    path: "/scenario",
  },
  {
    Icon: ChartLine,
    title: "Price Explorer",
    description: "Explore historical commodity prices and compare districts.",
    path: "/explorer",
  },
];

export default function Home() {
  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="hero-content">
          <span className="eyebrow">
            TELANGANA · AGRICULTURAL ECONOMICS · PS 1805
          </span>

          <h1>
            Understanding food prices.
            <br />
            <span>Empowering citizens.</span>
          </h1>

          <p>
            Discover the factors behind agricultural price
            changes, explore AI-powered predictions and
            simulate changing market conditions.
          </p>

          <div className="actions">
            <Link className="button" to="/dashboard">
              Explore Dashboard <ArrowRight size={18} />
            </Link>

            <Link className="button secondary" to="/drivers">
              Understand Inflation
            </Link>
          </div>
        </div>
      </section>

      <section className="overview-stats">
        <article>
          <h2>11</h2>
          <p>Commodities in dataset</p>
        </article>

        <article>
          <h2>16</h2>
          <p>Districts in dataset</p>
        </article>

        <article>
          <h2>Agri Predict</h2>
          <p>AI Prediction Engine</p>
        </article>

        <article>
          <h2>5</h2>
          <p>Platform Modules</p>
        </article>
      </section>

      <section className="platform-section">
        <span className="eyebrow">OUR PLATFORM</span>
        <h2>Explore agricultural intelligence</h2>

        <p className="muted">
          Understand prices, discover relationships and
          explore hypothetical market scenarios.
        </p>

        <div className="module-grid">
          {modules.map(({ Icon, title, description, path }) => (
            <Link
              className="module-card"
              to={path}
              key={title}
            >
              <div className="module-icon">
                <Icon size={26} />
              </div>

              <h3>{title}</h3>
              <p>{description}</p>

              <span className="module-link">
                Explore module <ArrowRight size={16} />
              </span>
            </Link>
          ))}
        </div>
      </section>

    </main>
  );
}
