import { AlertCircle, CheckCircle2 } from "lucide-react";
import { DataSourceBadge } from "../common/DataSourceBadge";
import { RiskBadge } from "../common/RiskBadge";

export function ResultSummaryCard({ result }) {
  const barColors = {
    High: "bg-oxide",
    Medium: "bg-gold",
    Low: "bg-sage",
  };

  const bannerClasses = result.predicted_churn
    ? "border-oxide/35 bg-oxide/10 text-oxide-deep"
    : "border-sage/35 bg-sage/15 text-sage-deep";

  return (
    <div className="overflow-hidden rounded-lg border border-stoneborder bg-linen shadow-editorial">
      {/* Editorial Top Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stoneborder bg-parchment/45 px-6 py-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <DataSourceBadge variant="ml" />
            <span className="text-xs text-mutedink">
              {new Date(result.created_at).toLocaleString()}
            </span>
          </div>
          <h2 className="mt-2 font-display text-xl font-bold text-olive">
            {result.customer_name || "Customer Churn Evaluation"}
            {result.customer_code ? (
              <span className="ml-2 font-sans text-sm font-medium text-mutedink">
                ({result.customer_code})
              </span>
            ) : null}
          </h2>
          {result.notes && (
            <p className="mt-0.5 text-xs text-mutedink">{result.notes}</p>
          )}
        </div>

        <RiskBadge riskLevel={result.risk_level} />
      </div>

      <div className="space-y-6 p-6">
        {/* Hero Probability + 4 Separated Metrics */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Strong Visual Churn Probability Panel */}
          <div className="flex flex-col justify-between rounded-lg bg-olive p-5 text-linen lg:col-span-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A6A79E]">
                Primary Churn Probability
              </p>
              <p className="tabular-nums mt-2 font-display text-4xl font-extrabold tracking-tight text-linen">
                {result.churn_probability_pct.toFixed(2)}%
              </p>
              <p className="mt-1 text-xs text-[#C5C2B6]">
                Logit score: <span className="tabular-nums font-semibold text-gold">{result.logit_score}</span>
              </p>
            </div>

            <div className="mt-5 space-y-2">
              <div className="flex justify-between text-[11px] text-[#A6A79E]">
                <span>0% Stay</span>
                <span>40% · 50% · 70%</span>
                <span>100% Churn</span>
              </div>
              <div className="relative h-2.5 w-full overflow-hidden rounded-sm bg-olive-soft">
                <div
                  className={`h-full transition-all duration-300 ${
                    barColors[result.risk_level] || "bg-oxide"
                  }`}
                  style={{
                    width: `${Math.min(Math.max(result.churn_probability_pct, 1), 100)}%`,
                  }}
                />
                <div
                  className="absolute inset-y-0 w-0.5 bg-[#FAF8F1]/60"
                  style={{ left: "40%" }}
                  title="40% Medium Risk boundary"
                />
                <div
                  className="absolute inset-y-0 w-0.5 bg-gold"
                  style={{ left: "50%" }}
                  title="50% Binary Churn threshold"
                />
                <div
                  className="absolute inset-y-0 w-0.5 bg-[#FAF8F1]/60"
                  style={{ left: "70%" }}
                  title="70% High Risk boundary"
                />
              </div>
            </div>
          </div>

          {/* 4 Separated Readout Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
            <div className="rounded-lg border border-stoneborder bg-parchment/45 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-mutedink">
                1. Churn Probability
              </p>
              <p className="tabular-nums mt-1.5 font-display text-2xl font-bold text-olive">
                {result.churn_probability_pct.toFixed(2)}%
              </p>
              <p className="mt-1 text-xs text-mutedink">
                Continuous probability P(Churn = 1)
              </p>
            </div>

            <div className="rounded-lg border border-stoneborder bg-parchment/45 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-mutedink">
                2. Binary Prediction (50% Cut)
              </p>
              <p
                className={`mt-1.5 font-display text-2xl font-bold ${
                  result.predicted_churn ? "text-oxide" : "text-sage-deep"
                }`}
              >
                {result.prediction_label}
              </p>
              <p className="mt-1 text-xs text-mutedink">
                Model classification at ≥ 50.0% threshold
              </p>
            </div>

            <div className="rounded-lg border border-stoneborder bg-parchment/45 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-mutedink">
                3. Model Confidence
              </p>
              <p className="tabular-nums mt-1.5 font-display text-2xl font-bold text-olive">
                {result.confidence_pct.toFixed(2)}%
              </p>
              <p className="mt-1 text-xs text-mutedink">
                Confidence in predicted class: max(P, 1 − P)
              </p>
            </div>

            <div className="rounded-lg border border-stoneborder bg-parchment/45 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-mutedink">
                4. Risk Category
              </p>
              <p className="mt-1.5 font-display text-2xl font-bold text-olive">
                {result.risk_level} Risk
              </p>
              <p className="mt-1 text-xs text-mutedink">
                Low &lt;40% · Medium 40–69.99% · High ≥70%
              </p>
            </div>
          </div>
        </div>

        {/* Consistent Binary + Risk Summary Banner */}
        <div
          className={`flex items-center gap-3 rounded-md border px-4 py-3 text-sm ${bannerClasses}`}
        >
          {result.predicted_churn ? (
            <AlertCircle className="h-5 w-5 shrink-0" />
          ) : (
            <CheckCircle2 className="h-5 w-5 shrink-0" />
          )}
          <span>
            {result.predicted_churn ? (
              <>
                <strong>Binary Outcome: Churn</strong> — Placed in{" "}
                <strong>{result.risk_level} Risk</strong> tier with{" "}
                <span className="tabular-nums font-semibold">
                  {result.churn_probability_pct.toFixed(2)}%
                </span>{" "}
                churn probability (confidence{" "}
                <span className="tabular-nums">{result.confidence_pct.toFixed(2)}%</span>).
              </>
            ) : (
              <>
                <strong>Binary Outcome: No Churn</strong> — Placed in{" "}
                <strong>{result.risk_level} Risk</strong> tier with{" "}
                <span className="tabular-nums font-semibold">
                  {result.confidence_pct.toFixed(2)}%
                </span>{" "}
                retention confidence (churn probability{" "}
                <span className="tabular-nums">{result.churn_probability_pct.toFixed(2)}%</span>).
              </>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}
