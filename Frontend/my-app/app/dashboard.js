const $ = (id) => document.getElementById(id),
  crops = [
    "Onion",
    "Potato",
    "Tomato",
    "Green Chilli",
    "Brinjal",
    "Cabbage",
    "Cauliflower",
    "Carrot",
    "Groundnut",
    "Paddy",
  ];
const cropOf = (r) =>
  /^paddy/i.test(r.Commodity)
    ? "Paddy"
    : crops.find(
        (c) => c.toLowerCase() === String(r.Commodity).trim().toLowerCase(),
      );
let prices = [],
  ag = [],
  tab = "Overview",
  exported = [];
const fmt = (n) =>
  Number.isFinite(n)
    ? n.toLocaleString("en-IN", { maximumFractionDigits: 2 })
    : "—";
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const nums = (r, k) =>
  r
    .map((x) => x[k])
    .filter((x) => x != null && String(x).trim() !== "" && Number.isFinite(+x))
    .map(Number);
const avg = (r, k) => {
  let a = nums(r, k);
  return a.length ? a.reduce((s, v) => s + v, 0) / a.length : NaN;
};
const unique = (a) => [...new Set(a)].filter(Boolean).sort();
function options(id, values) {
  let el = $(id),
    old = el.value;
  el.innerHTML = ["All", ...values]
    .map((v) => `<option>${esc(v)}</option>`)
    .join("");
  if (values.includes(old)) el.value = old;
}
function init() {
  options("crop", crops);
  options("district", unique([...prices, ...ag].map((r) => r.District)));
  markets();
  render();
}
function markets() {
  options(
    "market",
    unique(
      prices
        .filter(
          (r) =>
            ($("district").value === "All" ||
              r.District === $("district").value) &&
            ($("crop").value === "All" || cropOf(r) === $("crop").value),
        )
        .map((r) => r.Market),
    ),
  );
}
function filtered(rows, isPrice) {
  return rows.filter(
    (r) =>
      cropOf(r) &&
      ($("crop").value === "All" || cropOf(r) === $("crop").value) &&
      ($("district").value === "All" || r.District === $("district").value) &&
      (!isPrice ||
        $("market").value === "All" ||
        r.Market === $("market").value) &&
      (!$("from").value || r.Arrival_Date >= $("from").value) &&
      (!$("to").value || r.Arrival_Date <= $("to").value),
  );
}
function group(rows, key, field) {
  let m = new Map();
  rows.forEach((r) => {
    let k = key(r);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(r);
  });
  return [...m]
    .map(([k, v]) => [k, avg(v, field)])
    .filter((x) => Number.isFinite(x[1]));
}
function metric(label, value) {
  return `<div class="metric"><span>${esc(label)}</span><strong>${typeof value === "number" ? fmt(value) : esc(value)}</strong></div>`;
}
function bars(title, data) {
  let max = Math.max(1, ...data.map((x) => Math.abs(x[1])));
  return `<article class="panel"><h2>${esc(title)}</h2>${data.length ? data.map(([k, v]) => `<div class="barrow"><span>${esc(k)}</span><div class="track"><div class="bar" style="width:${(Math.abs(v) / max) * 100}%"></div></div><span class="value">${fmt(v)}</span></div>`).join("") : "No matching records"}</article>`;
}
function trend(rows) {
  let data = group(rows, (r) => r.Arrival_Date.slice(0, 7), "Modal_Price").sort(
    (a, b) => a[0].localeCompare(b[0]),
  );
  if (!data.length)
    return '<article class="panel">No price observations</article>';
  let max = Math.max(1, ...data.map((x) => x[1])),
    x = (i) => 55 + (i * 510) / Math.max(1, data.length - 1),
    y = (v) => 210 - (v / max) * 175;
  return `<article class="panel"><h2>Monthly mean modal price</h2><svg viewBox="0 0 600 250" role="img" aria-label="Monthly average price trend">${[0, 0.25, 0.5, 0.75, 1].map((t) => `<line x1="55" x2="565" y1="${y(max * t)}" y2="${y(max * t)}" stroke="#dce7df"/><text x="49" y="${y(max * t) + 4}" text-anchor="end" font-size="10">${fmt(max * t)}</text>`).join("")}<polyline fill="none" stroke="#176344" stroke-width="3" points="${data.map((d, i) => `${x(i)},${y(d[1])}`).join(" ")}"/>${data.map((d, i) => `<circle cx="${x(i)}" cy="${y(d[1])}" r="4" fill="#176344"><title>${esc(d[0])}: ${fmt(d[1])}</title></circle><text x="${x(i)}" y="230" text-anchor="middle" font-size="9">${esc(d[0])}</text>`).join("")}</svg></article>`;
}
function render() {
  let p = filtered(prices, true),
    a = filtered(ag, false),
    isAg = ["Weather", "Supply"].includes(tab),
    r = isAg ? a : p;
  exported = r;
  let n = nums(p, "Min_Price"),
    m = nums(p, "Max_Price");
  $("status").textContent =
    `${p.length} price observations · ${a.length} agricultural observations`;
  $("note").textContent = isAg
    ? "Agricultural records are district-level; market filter does not apply. Weather fields are labelled simulated in the original schema. Production and stock figures are observation averages, not cumulative totals."
    : "Price units must be confirmed by the backend. Means are unweighted across matching observations.";
  let metrics = isAg
    ? tab === "Weather"
      ? [
          ["Mean rainfall (mm)", avg(a, "Rainfall_mm_Simulated")],
          ["Mean temperature (°C)", avg(a, "Average_Temperature_C_Simulated")],
          ["Mean estimated crop loss (%)", avg(a, "Estimated_Crop_Loss_Pct")],
        ]
      : [
          ["Mean production (tonnes)", avg(a, "Production_Tonnes")],
          ["Mean yield (kg/ha)", avg(a, "Yield_Kg_Per_Hectare")],
          [
            "Mean available stock (tonnes)",
            avg(a, "Estimated_Available_Stock_Tonnes"),
          ],
        ]
    : [
        ["Crops", unique(p.map(cropOf)).length],
        ["Markets", unique(p.map((r) => r.Market)).length],
        ["Minimum price", n.length ? Math.min(...n) : NaN],
        ["Maximum price", m.length ? Math.max(...m) : NaN],
        ["Mean modal price", avg(p, "Modal_Price")],
      ];
  $("metrics").innerHTML = metrics.map((x) => metric(...x)).join("");
  let charts = "";
  if (tab === "Overview" || tab === "Prices")
    charts =
      bars("Mean modal price by crop", group(p, cropOf, "Modal_Price")) +
      trend(p);
  if (tab === "Markets")
    charts =
      bars(
        "District mean modal price",
        group(p, (r) => r.District, "Modal_Price"),
      ) +
      bars(
        "Market mean modal price",
        group(p, (r) => r.Market, "Modal_Price").sort((a, b) => b[1] - a[1]),
      );
  if (tab === "Weather")
    charts =
      bars(
        "Mean rainfall by crop (mm)",
        group(a, cropOf, "Rainfall_mm_Simulated"),
      ) +
      bars(
        "Mean temperature by crop (°C)",
        group(a, cropOf, "Average_Temperature_C_Simulated"),
      ) +
      bars(
        "Mean estimated crop loss (%)",
        group(a, cropOf, "Estimated_Crop_Loss_Pct"),
      );
  if (tab === "Supply")
    charts =
      bars("Mean production (tonnes)", group(a, cropOf, "Production_Tonnes")) +
      bars(
        "Mean market arrivals (tonnes)",
        group(a, cropOf, "Estimated_Market_Arrivals_Tonnes"),
      ) +
      bars(
        "Mean available stock (tonnes)",
        group(a, cropOf, "Estimated_Available_Stock_Tonnes"),
      ) +
      bars("Mean yield (kg/ha)", group(a, cropOf, "Yield_Kg_Per_Hectare"));
  $("charts").innerHTML = charts;
  $("tabletitle").textContent =
    `${isAg ? "Agricultural" : "Price"} records (${r.length})`;
  let keys = Object.keys(r[0] || {});
  $("table").innerHTML = r.length
    ? `<table><thead><tr>${keys.map((k) => `<th>${esc(k.replaceAll("_", " "))}</th>`).join("")}</tr></thead><tbody>${r.map((row) => `<tr>${keys.map((k) => `<td>${esc(row[k])}</td>`).join("")}</tr>`).join("")}</tbody></table>`
    : "No records match these filters.";
  document
    .querySelectorAll("nav button")
    .forEach((b) => b.classList.toggle("active", b.textContent === tab));
}
for (let name of [
  "Overview",
  "Prices",
  "Markets",
  "Weather",
  "Supply",
  "Data",
]) {
  let b = document.createElement("button");
  b.textContent = name;
  b.onclick = () => {
    tab = name;
    render();
  };
  $("tabs").append(b);
}
for (let id of ["crop", "district", "market", "from", "to"])
  $(id).onchange = () => {
    if (["crop", "district"].includes(id)) markets();
    render();
  };
$("reset").onclick = () => {
  for (let id of ["crop", "district", "market"]) $(id).value = "All";
  $("from").value = $("to").value = "";
  markets();
  render();
};
$("export").onclick = () => {
  if (!exported.length) return;
  let keys = Object.keys(exported[0]),
    q = (v) => '"' + String(v ?? "").replaceAll('"', '""') + '"';
  let csv = [
    keys.map(q).join(","),
    ...exported.map((r) => keys.map((k) => q(r[k])).join(",")),
  ].join("\r\n");
  let url = URL.createObjectURL(new Blob([csv], { type: "text/csv" })),
    link = document.createElement("a");
  link.href = url;
  link.download = "agri_filtered.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
// Configure these URLs to match your backend API.
const API_BASE_URL = "http://localhost:8000/api/v1";
const ENDPOINTS = { prices: "/prices", agriculture: "/weather" };
async function getRows(path) {
  const response = await fetch(API_BASE_URL + path);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const payload = await response.json();
  const rows = Array.isArray(payload)
    ? payload
    : (payload.data ?? payload.items ?? payload.records);
  if (!Array.isArray(rows))
    throw new Error("Expected an array or {data: array}");
  return rows
    .map((r) => {
      const row = { ...r };
      const fields = [
        "State",
        "District",
        "Market",
        "Commodity",
        "Variety",
        "Grade",
        "Arrival_Date",
        "Min_Price",
        "Max_Price",
        "Modal_Price",
        "Crop_Season",
        "Cultivated_Area_Hectares",
        "Production_Tonnes",
        "Yield_Kg_Per_Hectare",
        "Rainfall_mm_Simulated",
        "Average_Temperature_C_Simulated",
        "Estimated_Crop_Loss_Pct",
        "Estimated_Market_Arrivals_Tonnes",
        "Estimated_Available_Stock_Tonnes",
      ];
      for (const field of fields)
        row[field] = r[field] ?? r[field.toLowerCase()];
      row.Arrival_Date = String(
        row.Arrival_Date ?? r.price_date ?? r.weather_date ?? "",
      ).slice(0, 10);
      row.Commodity = row.Commodity ?? r.commodity_name;
      row.Market = row.Market ?? r.market_name;
      row.District = row.District ?? r.district_name;
      return row;
    })
    .filter(
      (r) => !r.State || String(r.State).trim().toLowerCase() === "telangana",
    );
}
async function loadData() {
  $("connection").textContent = "Connecting to backend…";
  $("retry").disabled = true;
  const results = await Promise.allSettled([
    getRows(ENDPOINTS.prices),
    getRows(ENDPOINTS.agriculture),
  ]);
  prices = results[0].status === "fulfilled" ? results[0].value : [];
  ag = results[1].status === "fulfilled" ? results[1].value : [];
  const failures = results
    .map((r, i) =>
      r.status === "rejected"
        ? `${i === 0 ? "Prices" : "Agriculture"}: ${r.reason.message}`
        : "",
    )
    .filter(Boolean);
  $("connection").textContent = failures.length
    ? "Backend unavailable or incomplete — " + failures.join("; ")
    : "Backend connected";
  $("retry").disabled = false;
  init();
}
$("retry").onclick = loadData;
init();
loadData();
