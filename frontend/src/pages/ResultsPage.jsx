import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, FileCheck2, Info, SlidersHorizontal } from "lucide-react";
import { EmptyState } from "../components/common/EmptyState";
import { FactorContributionChart } from "../components/prediction/FactorContributionChart";
import { RecommendationsPanel } from "../components/prediction/RecommendationsPanel";
import { ResultSummaryCard } from "../components/prediction/ResultSummaryCard";
import {
  getLatestPrediction,
  getPredictionById,
} from "../services/historyStorage";

export function ResultsPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [showAllFactors, setShowAllFactors] = useState(false);

  const result =
    location.state?.result ||
    (id ? getPredictionById(id) : getLatestPrediction());

  if (!result) {
    return (
      <EmptyState
        icon={FileCheck2}
        title="No Prediction Result Selected"
        description="Submit a customer evaluation on Predict Churn or select a saved entry from Prediction History to review model probabilities and feature contributions."
        actionLabel="Go to Predict Churn"
        actionTo="/predict"
      />
    );
  }

  const handleModifyInputs = () => {
    navigate("/predict", {
      state: {
        prefill: {
          ...result.input_data,
          customer_name: result.customer_name || "",
          customer_code: result.customer_code || "",
          notes: result.notes || "",
        },
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/history"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-mutedink hover:text-olive"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Prediction History
        </Link>

        <button
          type="button"
          onClick={handleModifyInputs}
          className="inline-flex items-center gap-1.5 rounded-md border border-stoneborder bg-linen px-3.5 py-2 text-xs font-semibold text-olive shadow-editorial transition-colors hover:border-oxide hover:bg-parchment"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Modify Inputs &amp; Re-Run
        </button>
      </div>

      <ResultSummaryCard result={result} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-lg border border-stoneborder bg-linen p-5 shadow-editorial lg:col-span-2">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-stoneborder pb-3">
            <div>
              <h3 className="font-display text-base font-bold text-olive">
                Logistic Regression Feature Contributions
              </h3>
              <p className="text-xs text-mutedink">
                Exact standardized log-odds drivers computed from <code className="text-olive">coef_ × scaled_x</code>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAllFactors((prev) => !prev)}
              className="rounded-md border border-stoneborder bg-parchment/60 px-2.5 py-1 text-xs font-medium text-olive hover:bg-parchment"
            >
              {showAllFactors ? "Hide All 19 Drivers" : "Show All 19 Drivers"}
            </button>
          </div>

          <FactorContributionChart factors={result.top_factors} />

          {/* Explicit Distinction: Model Contributions vs Causal Explanations */}
          <div className="mt-4 flex items-start gap-2.5 rounded-md border border-gold/45 bg-gold/10 px-3.5 py-2.5 text-xs text-olive">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" />
            <p className="leading-relaxed">
              <strong>Model Weights vs. Real-World Causality:</strong> Contributions above represent exact mathematical log-odds shifts inside the fitted Logistic Regression model rather than standalone causal claims. Correlated features (such as <code className="rounded bg-parchment px-1">MonthlyCharges</code> alongside <code className="rounded bg-parchment px-1">Fiber optic</code> and add-ons) share linear weight across variables.
            </p>
          </div>

          {showAllFactors && (
            <div className="mt-4 overflow-x-auto border-t border-stoneborder pt-4">
              <table className="min-w-full divide-y divide-stoneborder text-left text-xs">
                <thead className="bg-parchment/70 font-semibold uppercase tracking-wide text-mutedink">
                  <tr>
                    <th className="px-3 py-2">Feature</th>
                    <th className="px-3 py-2">Input Value</th>
                    <th className="px-3 py-2">Log-Odds Impact</th>
                    <th className="px-3 py-2">Direction</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stoneborder/70">
                  {result.all_factors.map((f) => (
                    <tr key={f.feature} className="hover:bg-parchment/35">
                      <td className="px-3 py-2 font-semibold text-olive">{f.label}</td>
                      <td className="px-3 py-2 text-mutedink">{f.value}</td>
                      <td
                        className={`tabular-nums px-3 py-2 font-semibold ${
                          f.contribution > 0
                            ? "text-oxide"
                            : f.contribution < 0
                            ? "text-sage-deep"
                            : "text-mutedink"
                        }`}
                      >
                        {f.contribution > 0 ? "+" : ""}
                        {f.contribution.toFixed(4)}
                      </td>
                      <td className="px-3 py-2 text-mutedink">
                        {f.direction === "increases_churn"
                          ? "Increases Churn"
                          : f.direction === "reduces_churn"
                          ? "Reduces Churn"
                          : "Neutral"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <RecommendationsPanel recommendations={result.recommendations} />

          <div className="rounded-lg border border-stoneborder bg-linen p-5 shadow-editorial">
            <h3 className="border-b border-stoneborder pb-2.5 font-display text-sm font-bold text-olive">
              Customer Input Snapshot
            </h3>
            <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
              <div>
                <dt className="text-mutedink">Contract</dt>
                <dd className="font-semibold text-olive">{result.input_data.contract}</dd>
              </div>
              <div>
                <dt className="text-mutedink">Internet</dt>
                <dd className="font-semibold text-olive">{result.input_data.internet_service}</dd>
              </div>
              <div>
                <dt className="text-mutedink">Payment</dt>
                <dd className="font-semibold text-olive">{result.input_data.payment_method}</dd>
              </div>
              <div>
                <dt className="text-mutedink">Tenure</dt>
                <dd className="tabular-nums font-semibold text-olive">{result.input_data.tenure} mo</dd>
              </div>
              <div>
                <dt className="text-mutedink">Monthly Charges</dt>
                <dd className="tabular-nums font-semibold text-olive">
                  ${Number(result.input_data.monthly_charges).toFixed(2)}
                </dd>
              </div>
              <div>
                <dt className="text-mutedink">Total Charges</dt>
                <dd className="tabular-nums font-semibold text-olive">
                  ${Number(result.input_data.total_charges).toFixed(2)}
                </dd>
              </div>
              <div>
                <dt className="text-mutedink">Online Security</dt>
                <dd className="font-semibold text-olive">{result.input_data.online_security}</dd>
              </div>
              <div>
                <dt className="text-mutedink">Tech Support</dt>
                <dd className="font-semibold text-olive">{result.input_data.tech_support}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
