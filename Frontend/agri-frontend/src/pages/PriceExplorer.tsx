
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Filter, RotateCcw, Download } from "lucide-react";

import PriceChart from "../components/PriceChart";
import StatCard from "../components/StatCard";
import { demoPrices } from "../services/api";

export default function PriceExplorer() {
  const [params] = useSearchParams();

  const [crop, setCrop] = useState(
    params.get("commodity") || "All"
  );

  const [district, setDistrict] = useState("All");
  const [market, setMarket] = useState("All");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const commodities = [
    ...new Set(demoPrices.map((p) => p.commodity)),
  ];

  const districts = [
    ...new Set(demoPrices.map((p) => p.district)),
  ];

  const markets = [
    ...new Set(
      demoPrices
        .filter(
          (p) =>
            district === "All" || p.district === district
        )
        .map((p) => p.market)
    ),
  ];

  const rows = demoPrices.filter(
    (p) =>
      (crop === "All" || p.commodity === crop) &&
      (district === "All" || p.district === district) &&
      (market === "All" || p.market === market) &&
      (!fromDate || p.price_date >= fromDate) &&
      (!toDate || p.price_date <= toDate)
  );

  const average = rows.length
    ? rows.reduce((sum, p) => sum + p.modal_price, 0) /
      rows.length
    : null;

  const minimum = rows.length
    ? Math.min(...rows.map((p) => p.min_price))
    : null;

  const maximum = rows.length
    ? Math.max(...rows.map((p) => p.max_price))
    : null;

  function resetFilters() {
    setCrop("All");
    setDistrict("All");
    setMarket("All");
    setFromDate("");
    setToDate("");
  }

  function downloadCSV() {
    const headers = [
      "Commodity",
      "District",
      "Market",
      "Date",
      "Minimum",
      "Maximum",
      "Modal",
      "Unit",
      "Source",
    ];

    const records = rows.map((p) => [
      p.commodity,
      p.district,
      p.market,
      p.price_date,
      p.min_price,
      p.max_price,
      p.modal_price,
      p.price_unit,
      p.source_name,
    ]);

    const csv = [headers, ...records]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value).replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "agri-demo-prices.csv";
    anchor.click();

    URL.revokeObjectURL(url);
  }

  return (
    <main className="dashboard-page">
      <div className="page-heading">
        <span className="eyebrow">
          MARKET DATA / PRICE EXPLORER
        </span>

        <h1>Price explorer</h1>

        <p className="muted">
          Compare agricultural commodity prices across
          districts and markets.
        </p>
      </div>

      

      <article className="dashboard-panel">
        <div className="panel-heading">
          <h2>
            <Filter size={20} /> Filter prices
          </h2>

          <button
            className="outline-button"
            onClick={resetFilters}
          >
            <RotateCcw size={16} /> Reset
          </button>
        </div>

        <div className="explorer-filters">
          <label>
            Commodity
            <select
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
            >
              {["All", ...commodities].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>

          <label>
            District
            <select
              value={district}
              onChange={(e) => {
                setDistrict(e.target.value);
                setMarket("All");
              }}
            >
              {["All", ...districts].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>

          <label>
            Market
            <select
              value={market}
              onChange={(e) => setMarket(e.target.value)}
            >
              {["All", ...markets].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>

          <label>
            From date
            <input
              type="date"
              value={fromDate}
              max={toDate || undefined}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </label>

          <label>
            To date
            <input
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(e) => setToDate(e.target.value)}
            />
          </label>
        </div>
      </article>

      <div className="dashboard-stats">
        <StatCard
          title="Average Modal Price"
          value={
            average === null
              ? "—"
              : `₹${average.toFixed(2)}`
          }
          detail="INR/kg · Demo"
        />

        <StatCard
          title="Minimum Price"
          value={minimum === null ? "—" : `₹${minimum}`}
          detail="INR/kg · Demo"
        />

        <StatCard
          title="Maximum Price"
          value={maximum === null ? "—" : `₹${maximum}`}
          detail="INR/kg · Demo"
        />

        <StatCard
          title="Matching Records"
          value={String(rows.length)}
          detail="Filtered observations"
        />
      </div>

      <article className="dashboard-panel">
        <h2>Price comparison</h2>

        {rows.length ? (
          <PriceChart prices={rows} />
        ) : (
          <div className="empty-state">
            No matching price records. Try changing filters.
          </div>
        )}
      </article>

      <article className="dashboard-panel">
        <div className="panel-heading">
          <h2>Market observations</h2>

          <button
            onClick={downloadCSV}
            disabled={!rows.length}
          >
            <Download size={17} /> Export CSV
          </button>
        </div>

        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                {[
                  "Commodity",
                  "District",
                  "Market",
                  "Date",
                  "Min",
                  "Max",
                  "Modal",
                  "Unit",
                ].map((heading) => (
                  <th key={heading}>{heading}</th>
                ))}
              </tr>
            </thead>

            <tbody>
              {rows.map((p, index) => (
                <tr key={index}>
                  <td>{p.commodity}</td>
                  <td>{p.district}</td>
                  <td>{p.market}</td>
                  <td>{p.price_date}</td>
                  <td>{p.min_price}</td>
                  <td>{p.max_price}</td>
                  <td>
                    <strong>{p.modal_price}</strong>
                  </td>
                  <td>{p.price_unit}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {!rows.length && (
            <p className="empty-state">No records found.</p>
          )}
        </div>
      </article>
    </main>
  );
}
