import { useEffect, useState } from "react";
import { Download, Printer, RefreshCw } from "lucide-react";
import { DemoSessionCharts } from "../components/analytics/DemoSessionCharts";
import { EdaBenchmarksCharts } from "../components/analytics/EdaBenchmarksCharts";
import { ModelComparisonChart } from "../components/analytics/ModelComparisonChart";
import { DataSourceBadge } from "../components/common/DataSourceBadge";
import { api } from "../services/api";
import {
  computeSessionStats,
  exportHistoryToCsv,
  getPredictionHistory,
} from "../services/historyStorage";

export function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [historyItems] = useState(() => getPredictionHistory());
  const sessionStats = computeSessionStats(historyItems);

  const loadAnalytics = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.getAnalytics();
      setAnalytics(data);
    } catch (err) {
      setError(err.message || "Failed to load analytics data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-64 animate-pulse rounded-lg border border-stoneborder bg-linen" />
        <div className="h-64 animate-pulse rounded-lg border border-stoneborder bg-linen" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-oxide/40 bg-linen p-6 shadow-editorial">
        <p className="font-display text-sm font-bold text-oxide-deep">{error}</p>
        <button
          type="button"
          onClick={loadAnalytics}
          className="mt-3 inline-flex items-center gap-2 rounded-md bg-oxide px-4 py-2 text-xs font-semibold text-linen hover:bg-oxide-hover"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      </div>
    );
  }

  const { eda_baseline, portfolio_breakdown, model_comparison } = analytics;

  return (
    <div className="space-y-8">
      {/* Report Controls Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-lg border border-stoneborder bg-linen px-5 py-3.5 shadow-editorial">
        <p className="text-xs text-mutedink">
          Strictly separates <strong className="text-olive">7,043-customer EDA benchmarks</strong> from{" "}
          <strong className="text-olive">12 dummy portfolio records</strong> and your{" "}
          <strong className="text-olive">browser session history</strong>.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={historyItems.length === 0}
            onClick={() => exportHistoryToCsv(historyItems)}
            className="inline-flex items-center gap-1.5 rounded-md border border-stoneborder bg-parchment/60 px-3 py-1.5 text-xs font-semibold text-olive hover:bg-parchment disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export Session CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-md bg-oxide px-3.5 py-1.5 text-xs font-semibold text-linen hover:bg-oxide-hover"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Section 1: Model Evaluation & Key EDA Findings */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stoneborder pb-2.5">
          <div>
            <h2 className="font-display text-base font-bold text-olive">
              1. Model Evaluation &amp; Benchmark Insights
            </h2>
            <p className="text-xs text-mutedink">
              Verified holdout evaluation (1,409 test rows) and executive EDA summary
            </p>
          </div>
          <DataSourceBadge variant="eda" />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-stoneborder bg-linen p-5 shadow-editorial">
            <h3 className="font-display text-sm font-bold text-olive">
              Notebook Model Accuracy Comparison
            </h3>
            <p className="mt-0.5 text-xs text-mutedink">
              Logistic Regression achieved 79.42% test accuracy and was selected for deployment
            </p>
            <div className="mt-3">
              <ModelComparisonChart models={model_comparison} />
            </div>
          </div>

          <div className="rounded-lg border border-stoneborder bg-linen p-5 shadow-editorial">
            <h3 className="font-display text-sm font-bold text-olive">
              Executive Dataset Findings ({eda_baseline.total_customers.toLocaleString()} Customers)
            </h3>
            <p className="mt-0.5 text-xs text-mutedink">
              Baseline churn rate:{" "}
              <span className="tabular-nums font-semibold text-olive">
                {eda_baseline.overall_churn_rate_pct}%
              </span>{" "}
              ({eda_baseline.churned_customers.toLocaleString()} churned ·{" "}
              {eda_baseline.retained_customers.toLocaleString()} retained)
            </p>

            <div className="mt-4 space-y-2.5">
              {eda_baseline.key_drivers.map((item) => (
                <div
                  key={item.factor}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-stoneborder/80 bg-parchment/55 px-3.5 py-2.5 text-xs"
                >
                  <span className="font-semibold text-olive">{item.factor}</span>
                  <span className="text-mutedink">{item.impact}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Dataset EDA Segment Charts */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stoneborder pb-2.5">
          <div>
            <h2 className="font-display text-base font-bold text-olive">
              2. Original Dataset Churn Patterns (EDA Report)
            </h2>
            <p className="text-xs text-mutedink">
              Historical churn rates across contract, internet tier, and payment channel
            </p>
          </div>
          <DataSourceBadge variant="eda" />
        </div>
        <EdaBenchmarksCharts eda={eda_baseline} />
      </section>

      {/* Section 3: Demo Portfolio vs. Live Browser Session */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stoneborder pb-2.5">
          <div>
            <h2 className="font-display text-base font-bold text-olive">
              3. Demo Portfolio &amp; Current Prediction Session
            </h2>
            <p className="text-xs text-mutedink">
              Live ML scores across dummy profiles alongside your browser-saved runs
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <DataSourceBadge variant="demo" />
            <DataSourceBadge variant="local" />
          </div>
        </div>
        <DemoSessionCharts
          portfolioBreakdown={portfolio_breakdown}
          sessionStats={sessionStats}
        />
      </section>
    </div>
  );
}
