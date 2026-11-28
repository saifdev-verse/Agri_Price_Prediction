
/* =========================================
   AGRI-PRICE INTELLIGENCE
   Dashboard JavaScript
========================================= */

const crops = [
    "Onion",
    "Potato",
    "Tomato",
    "Green Chilli",
    "Brinjal",
    "Cabbage",
    "Cauliflower",
    "Carrot",
    "Groundnut",
    "Paddy"
];

const cropColors = {
    "Onion": "#a855f7",
    "Potato": "#c49a56",
    "Tomato": "#ef4444",
    "Green Chilli": "#16a34a",
    "Brinjal": "#7c3aed",
    "Cabbage": "#65a30d",
    "Cauliflower": "#94a3b8",
    "Carrot": "#f97316",
    "Groundnut": "#92400e",
    "Paddy": "#ca8a04"
};

let allData = [];
let priceChart = null;
let commodityChart = null;

const $ = id => document.getElementById(id);

/* Currency Formatting */

function money(value) {

    if (value === null || !Number.isFinite(value)) {
        return "—";
    }

    return "₹" + value.toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });
}

/* Quintal to Kilogram Conversion */

function pricePerKg(price) {
    return price / 100;
}

/* Normalize Commodity Names */

function normaliseCommodity(value) {

    const name = String(value || "")
        .trim()
        .toLowerCase();

    if (name.startsWith("paddy")) {
        return "Paddy";
    }

    return crops.find(
        crop => crop.toLowerCase() === name
    ) || null;
}

/* Parse Numeric Prices */

function parsePrice(value) {

    const text = String(value ?? "")
        .replace(/,/g, "")
        .trim();

    if (!text) return null;

    const number = Number(text);

    return Number.isFinite(number) && number >= 0
        ? number
        : null;
}

/* Format Dates */

function formatDate(value) {

    const date = new Date(value + "T00:00:00");

    return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleDateString("en-IN");
}

/* Process CSV Data */

function processCSV(result, fileName) {

    const requiredColumns = [
        "State",
        "District",
        "Market",
        "Commodity",
        "Variety",
        "Grade",
        "Arrival_Date",
        "Min_Price",
        "Max_Price",
        "Modal_Price"
    ];

    const fields = result.meta.fields || [];

    const missing = requiredColumns.filter(
        column => !fields.includes(column)
    );

    if (missing.length > 0) {

        $("notice").textContent =
            "Missing CSV columns: " + missing.join(", ");

        return;
    }

    const validData = result.data.map(row => ({

        ...row,

        crop: normaliseCommodity(row.Commodity),

        originalCommodity: row.Commodity,

        min: parsePrice(row.Min_Price),

        max: parsePrice(row.Max_Price),

        modal: parsePrice(row.Modal_Price),

        date: String(row.Arrival_Date || "").trim()

    })).filter(row =>

        row.crop &&
        row.State.trim().toLowerCase() === "telangana" &&
        row.District &&
        row.Market &&
        /^\d{4}-\d{2}-\d{2}$/.test(row.date) &&
        !Number.isNaN(Date.parse(row.date)) &&
        row.min !== null &&
        row.max !== null &&
        row.modal !== null &&
        row.min <= row.modal &&
        row.modal <= row.max

    );

    if (!validData.length) {

        $("notice").textContent =
            "No valid Telangana commodity records found.";

        return;
    }

    allData = validData;

    populateFilters();

    updateDashboard();

    $("notice").textContent =
        fileName + " loaded successfully. " +
        allData.length + " valid records. " +
        (result.data.length - allData.length) +
        " excluded records. Prices: ₹/quintal.";

    $("notice").style.background = "#e8f5e9";
    $("notice").style.color = "#176b43";
}

/* Automatically Load commodities.csv */

async function loadDefaultCSV() {

    try {

        const response = await fetch("commodities.csv");

        if (!response.ok) {
            throw new Error("CSV file not found");
        }

        const csvText = await response.text();

        const result = Papa.parse(csvText, {
            header: true,
            skipEmptyLines: "greedy",
            transformHeader: header => header.trim()
        });

        processCSV(result, "commodities.csv");

    } catch (error) {

        $("notice").textContent =
            "Automatic loading failed. " +
            "Please upload your commodities.csv file.";
    }
}

/* Manual CSV Upload */

$("csvFile").addEventListener("change", event => {

    const file = event.target.files[0];

    if (!file) return;

    Papa.parse(file, {

        header: true,

        skipEmptyLines: "greedy",

        transformHeader: header => header.trim(),

        complete: result => {
            processCSV(result, file.name);
        },

        error: () => {
            $("notice").textContent =
                "Unable to read the CSV file.";
        }

    });
});

/* Populate Dropdown Filters */

function populateSelect(id, values, label) {

    const select = $(id);

    const previous = select.value;

    select.replaceChildren(new Option(label, "All"));

    const uniqueValues = [...new Set(values)]
        .filter(Boolean)
        .sort();

    uniqueValues.forEach(value => {

        select.add(new Option(value, value));

    });

    select.value = uniqueValues.includes(previous)
        ? previous
        : "All";
}

function populateFilters() {

    populateSelect(
        "commodityFilter",
        allData.map(row => row.crop),
        "All Commodities"
    );

    populateSelect(
        "districtFilter",
        allData.map(row => row.District),
        "All Districts"
    );

    populateSelect(
        "marketFilter",
        allData.map(row => row.Market),
        "All Markets"
    );

    populateSelect(
        "varietyFilter",
        allData.map(row => row.Variety),
        "All Varieties"
    );
}

/* Filter Events */

[
    "commodityFilter",
    "districtFilter",
    "marketFilter",
    "varietyFilter"

].forEach(id => {

    $(id).addEventListener("change", updateDashboard);

});

/* Apply Selected Filters */

function filteredData() {

    const commodity = $("commodityFilter").value;
    const district = $("districtFilter").value;
    const market = $("marketFilter").value;
    const variety = $("varietyFilter").value;

    return allData.filter(row =>

        (commodity === "All" || row.crop === commodity) &&

        (district === "All" || row.District === district) &&

        (market === "All" || row.Market === market) &&

        (variety === "All" || row.Variety === variety)

    );
}

/* Average Calculation */

function average(rows, key) {

    if (!rows.length) return null;

    return rows.reduce(
        (sum, row) => sum + row[key], 0
    ) / rows.length;
}

/* Update Dashboard Statistics */

function updateDashboard() {

    const rows = filteredData();

    $("totalCommodities").textContent =
        new Set(rows.map(row => row.crop)).size;

    $("totalMarkets").textContent =
        new Set(rows.map(row => row.Market)).size;

    $("totalRecords").textContent = rows.length;

    $("averagePrice").textContent =
        money(average(rows, "modal"));

    $("minPrice").textContent = rows.length
        ? money(Math.min(...rows.map(row => row.min)))
        : "—";

    $("maxPrice").textContent = rows.length
        ? money(Math.max(...rows.map(row => row.max)))
        : "—";

    $("avgMin").textContent =
        money(average(rows, "min"));

    $("avgMax").textContent =
        money(average(rows, "max"));

    updateCharts(rows);

    updateTable(rows);
}

/* Chart Configuration */

function chartOptions() {

    return {

        responsive: true,

        maintainAspectRatio: false,

        interaction: {
            mode: "nearest",
            intersect: false
        },

        plugins: {

            legend: {
                position: "bottom"
            },

            tooltip: {

                callbacks: {

                    label: context =>
                        context.dataset.label + ": " +
                        money(context.parsed.y) +
                        "/quintal"
                }
            }
        },

        scales: {

            y: {
                beginAtZero: false,

                title: {
                    display: true,
                    text: "Price (₹/quintal)"
                }
            }
        }
    };
}

/* Generate Historical Price Charts */

function updateCharts(rows) {

    const selectedCrops = crops.filter(crop =>
        rows.some(row => row.crop === crop)
    );

    const dates = [...new Set(
        rows.map(row => row.date)
    )].sort();

    const datasets = selectedCrops.map(crop => {

        const cropRows = rows.filter(
            row => row.crop === crop
        );

        return {

            label: crop,

            data: dates.map(date => {

                const dailyRows = cropRows.filter(
                    row => row.date === date
                );

                return average(dailyRows, "modal");
            }),

            borderColor: cropColors[crop],

            backgroundColor: cropColors[crop],

            borderWidth: 2,

            pointRadius: 2,

            tension: 0,

            spanGaps: true,

            fill: false
        };
    });

    if (priceChart) {
        priceChart.destroy();
    }

    const trendOptions = chartOptions();

    trendOptions.scales.x = {

        ticks: {
            maxTicksLimit: 12
        }
    };

    priceChart = new Chart($("priceChart"), {

        type: "line",

        data: {
            labels: dates.map(formatDate),
            datasets: datasets
        },

        options: trendOptions
    });

    /* Commodity Comparison Chart */

    const averagePrices = selectedCrops.map(crop =>

        average(
            rows.filter(row => row.crop === crop),
            "modal"
        )
    );

    if (commodityChart) {
        commodityChart.destroy();
    }

    const barOptions = chartOptions();

    barOptions.plugins.legend.display = false;
    barOptions.scales.y.beginAtZero = true;

    commodityChart = new Chart($("commodityChart"), {

        type: "bar",

        data: {

            labels: selectedCrops,

            datasets: [{

                label: "Average Modal Price",

                data: averagePrices,

                backgroundColor: selectedCrops.map(
                    crop => cropColors[crop]
                ),

                borderRadius: 5
            }]
        },

        options: barOptions
    });
}

/* Display Market Records */

function updateTable(rows) {

    const tableBody = $("tableBody");

    tableBody.replaceChildren();

    const sortedRows = [...rows].sort(
        (a, b) => b.date.localeCompare(a.date)
    );

    if (!sortedRows.length) {

        tableBody.innerHTML =
            '<tr><td colspan="8">' +
            'No matching records found.' +
            '</td></tr>';

        $("recordStatus").textContent =
            "0 matching records";

        return;
    }

    sortedRows.slice(0, 100).forEach(row => {

        const tr = document.createElement("tr");

        const values = [

            formatDate(row.date),

            row.originalCommodity,

            row.District,

            row.Market,

            row.Variety,

            money(row.min),

            money(row.max),

            money(row.modal)

        ];

        values.forEach(value => {

            const td = document.createElement("td");

            td.textContent = value;

            tr.appendChild(td);

        });

        tableBody.appendChild(tr);
    });

    $("recordStatus").textContent =
        "Showing " +
        Math.min(sortedRows.length, 100) +
        " of " + sortedRows.length +
        " matching records. Prices in ₹/quintal.";
}

/* Export Filtered CSV */

function downloadCSV() {

    const rows = filteredData();

    if (!rows.length) {

        alert("No records available to export.");

        return;
    }

    const exportData = rows.map(row => ({

        State: row.State,

        District: row.District,

        Market: row.Market,

        Commodity: row.originalCommodity,

        Variety: row.Variety,

        Grade: row.Grade,

        Arrival_Date: row.date,

        Min_Price: row.min,

        Max_Price: row.max,

        Modal_Price: row.modal,

        Modal_Price_Per_Kg: pricePerKg(row.modal)

    }));

    const csv = Papa.unparse(exportData, {
        escapeFormulae: true
    });

    const blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "agri_price_filtered_records.csv";

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* Sidebar Navigation */

document.querySelectorAll(".nav a").forEach(link => {

    link.addEventListener("click", () => {

        document.querySelectorAll(".nav a")
            .forEach(item => {
                item.classList.remove("active");
            });

        link.classList.add("active");
    });
});

/* Initialize Dashboard */

loadDefaultCSV();

document.addEventListener("DOMContentLoaded", () => {

    const commodity = document.getElementById("commodity");
    const district = document.getElementById("district");
    const market = document.getElementById("market");
    const date = document.getElementById("date");
    const apply = document.getElementById("apply");
    const reset = document.getElementById("reset");
    const search = document.getElementById("search");
    const selectedCrop = document.getElementById("selectedCrop");

    // Sidebar navigation
    const links = document.querySelectorAll(".sidebar nav a");

    links.forEach(link => {
        link.addEventListener("click", () => {
            links.forEach(item => {
                item.classList.remove("active");
            });

            link.classList.add("active");
        });
    });

    // Commodity selection
    commodity.addEventListener("change", () => {
        selectedCrop.textContent =
            commodity.options[commodity.selectedIndex].text;
    });

    // Apply filters
    apply.addEventListener("click", () => {

        const filters = {
            commodity: commodity.value,
            district: district.value,
            market: market.value,
            date: date.value
        };

        selectedCrop.textContent =
            commodity.options[commodity.selectedIndex].text;

        // Event for future backend integration
        document.dispatchEvent(
            new CustomEvent("filtersChanged", {
                detail: filters
            })
        );

        console.log("Selected filters:", filters);
    });

    // Reset filters
    reset.addEventListener("click", () => {

        commodity.value = "all";
        district.value = "all";
        market.value = "all";
        date.value = "";
        search.value = "";

        selectedCrop.textContent = "All Commodities";

        document.querySelectorAll("#marketTable tr")
            .forEach(row => {
                row.style.display = "";
            });

        apply.click();
    });

    // Search displayed market records
    search.addEventListener("input", () => {

        const query = search.value.toLowerCase();

        const rows = document.querySelectorAll(
            "#marketTable tr"
        );

        rows.forEach(row => {

            if (row.querySelector(".empty")) return;

            const text = row.textContent.toLowerCase();

            row.style.display =
                text.includes(query) ? "" : "none";
        });
    });

});
