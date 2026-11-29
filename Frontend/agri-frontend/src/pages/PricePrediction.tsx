import { useState } from "react";
import type { FormEvent } from "react";

import {
  Brain,
  ChartNoAxesCombined,
  RotateCcw,
  Info,
  Leaf,
  MapPin,
  Database,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";

import PredictionForm, {
  defaultPriceInput,
} from "../components/PredictionForm";

import { predictPrice } from "../services/api";

import type { PriceInput } from "../types/prediction";

export default function PricePrediction() {
  const [input, setInput] = useState<PriceInput>({
    ...defaultPriceInput,
  });

  const [result, setResult] = useState<Record<string, unknown> | null>(null);

  const [submittedInput, setSubmittedInput] = useState<PriceInput | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handlePrediction(e: FormEvent) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    const request = { ...input };

    try {
      const response = await predictPrice(request);

      setResult(response);
      setSubmittedInput(request);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to retrieve prediction.",
      );
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setInput({ ...defaultPriceInput });
    setResult(null);
    setSubmittedInput(null);
    setError("");
  }
  const predictionData = result?.data as
    | {
        model?: string;
        baseline_prediction?: number;
      }
    | undefined;

  const prediction = predictionData?.baseline_prediction;

  const modelName = predictionData?.model ?? "Model C";

  const predictedPrice =
    typeof prediction === "number" && Number.isFinite(prediction)
      ? prediction
      : null;

  return (
    <main className="dashboard-page">
      <div className="page-heading">
        <span className="eyebrow">ARTIFICIAL INTELLIGENCE / Agri Predict</span>

        <h1>Predict commodity prices</h1>

        <p className="muted">
          Estimate agricultural commodity prices using production, weather,
          supply and historical price parameters.
        </p>
      </div>

    

      <div className="prediction-layout">
        <article className="dashboard-panel">
          <div className="panel-heading">
            <h2>
              <Brain size={24} />
              Prediction inputs
            </h2>

            <button
              type="button"
              className="outline-button"
              onClick={resetForm}
              disabled={loading}
            >
              <RotateCcw size={16} />
              Reset
            </button>
          </div>

          <form onSubmit={handlePrediction}>
            <PredictionForm
              value={input}
              onChange={setInput}
              disabled={loading}
            />

            <button className="predict-button" type="submit" disabled={loading}>
              <Brain size={20} />

              {loading ? "Generating prediction..." : "Predict Price"}
            </button>
          </form>
        </article>

        <div className="prediction-results">
          <article className="model-card">
            <Brain size={32} />
            <h2>Agri Predict</h2>
            <p>Combined AI prediction engine</p>
            <small>16 input features</small>
          </article>

          <article className="dashboard-panel result-card">
            <h2>Prediction results</h2>

            {loading ? (
              <div className="empty-state" role="status">
                <div className="loading-spinner" />
                Retrieving AI prediction...
              </div>
            ) : error ? (
              <div className="analysis-error" role="alert">
                <h3>Prediction unavailable</h3>
                <p>{error}</p>
              </div>
            ) : result ? (
              <div className="prediction-output">
                <div className="prediction-success-label">
                  <CheckCircle2 size={18} />
                  Prediction completed
                </div>

                <div className="prediction-price-card">
                  <div className="prediction-price-label">
                    <TrendingUp size={24} />
                    AI BASELINE PREDICTION
                  </div>

                  <div className="prediction-price-number">
                    {predictedPrice !== null
                      ? predictedPrice.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })
                      : "Unavailable"} per quintal(q)
                  </div>

                  <p>Estimated commodity price</p>

                  <div className="prediction-model-strip">
                    <Brain size={20} />
                    <span> Agri Predict </span>
                    <small>AI Generated</small>
                  </div>
                </div>

                <div className="prediction-detail-grid">
                  <div className="prediction-detail-card">
                    <Leaf size={24} />
                    <span>Commodity</span>
                    <strong>{submittedInput?.Commodity}</strong>
                  </div>

                  <div className="prediction-detail-card">
                    <MapPin size={24} />
                    <span>District</span>
                    <strong>{submittedInput?.District}</strong>
                  </div>

                  <div className="prediction-detail-card">
                    <Brain size={24} />
                    <span>Prediction Model</span>
                    <strong> Agri Predict </strong>
                  </div>

                  <div className="prediction-detail-card">
                    <Database size={24} />
                    <span>Input Features</span>
                    <strong>16</strong>
                  </div>
                </div>

                <div className="prediction-success-message">
                  <CheckCircle2 size={25} />

                  <div>
                    <strong>Analysis completed successfully</strong>

                    <p>
                      The AI model has processed the supplied agricultural,
                      weather, supply and historical price parameters.
                    </p>
                  </div>
                </div>

                <div className="prediction-disclaimer">
                  <Info size={18} />

                  <p>
                    This prediction is a model-generated estimate based on
                    demonstration data and is not a guaranteed market price.
                  </p>
                </div>
              </div>
            ) : (
              <div className="prediction-empty">
                <ChartNoAxesCombined size={52} />

                <h3>Ready to predict</h3>

                <p>
                  Select a commodity, review the agricultural parameters and
                  click Predict Price.
                </p>
              </div>
            )}
          </article>

          <article className="dashboard-panel">
            <h3>How does prediction work?</h3>

            <div className="prediction-process">
              <span>01 — Agricultural inputs</span>
              <span>02 — FastAPI request</span>
              <span>03 — Agri Predict processing</span>
              <span>04 — Predicted price</span>
            </div>
          </article>
        </div>
      </div>
    </main>
  );
}
