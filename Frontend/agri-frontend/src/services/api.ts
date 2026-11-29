import type {
  PriceInput,
  ScenarioRequest,
} from "../types/prediction";

export type Price = {
  commodity: string;
  district: string;
  market: string;
  price_date: string;
  min_price: number;
  max_price: number;
  modal_price: number;
  price_unit: string;
  source_name: string;
};
// Fictional demo records, not observed prices.
export const demoPrices: Price[] = [
  ["Onion", "Hyderabad", "Rythu Bazaar", 32],
  ["Potato", "Hyderabad", "Rythu Bazaar", 24],
  ["Tomato", "Hyderabad", "Rythu Bazaar", 20],
  ["Onion", "Warangal", "Cherial APMC", 36],
  ["Potato", "Warangal", "Cherial APMC", 26],
  ["Tomato", "Warangal", "Cherial APMC", 28],
].map(([commodity, district, market, price]) => ({
  commodity: String(commodity),
  district: String(district),
  market: String(market),
  price_date: "2026-11-28",
  min_price: Number(price) - 3,
  max_price: Number(price) + 3,
  modal_price: Number(price),
  price_unit: "INR/kg",
  source_name: "Fictional demo",
}));
export const API_BASE = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");
// Proposed contract: backend returns Price[]. Adapt after confirming Swagger schema.
export async function fetchPrices(): Promise<Price[]> {
  const r = await fetch(`${API_BASE}/prices`);
  if (!r.ok) throw new Error("Price request failed");
  const data = await r.json();
  if (!Array.isArray(data)) throw new Error("Expected a price array");
  return data;
}

export async function fetchDriverAnalysis(
  commodity?: string,
  signal?: AbortSignal
): Promise<unknown> {
  const params = new URLSearchParams();

  if (commodity && commodity !== "All") {
    params.set("commodity", commodity);
  }

  const query = params.toString();

  const response = await fetch(
    `${API_BASE}/api/v1/analysis/drivers${
      query ? `?${query}` : ""
    }`,
    {
      signal,
      headers: {
        Accept: "application/json",
      },
    }
  );

  const result = await response.json();

  if (!response.ok || result?.success === false) {
    throw new Error(
      typeof result?.detail === "string"
        ? result.detail
        : typeof result?.error === "string"
          ? result.error
          : "Unable to load inflation driver analysis."
    );
  }

  return result;
}

async function postModelRequest(
  endpoint: string,
  payload: PriceInput | ScenarioRequest
): Promise<Record<string, unknown>> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  const result = await response.json();

  if (!response.ok || result.success === false) {
    const detail = result.detail ?? result.error;

    throw new Error(
      typeof detail === "string"
        ? detail
        : detail
          ? JSON.stringify(detail)
          : `Request failed: ${response.status}`
    );
  }

  return result;
}

export function predictPrice(input: PriceInput) {
  return postModelRequest("/api/v1/predict", input);
}

export function simulateScenario(input: ScenarioRequest) {
  return postModelRequest("/api/v1/scenario", input);
}

