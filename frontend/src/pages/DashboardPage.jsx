import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Award,
  Cpu,
  History,
  RefreshCw,
  Users,
} from "lucide-react";
import { api } from "../services/api";
import { computeSessionStats, getPredictionHistory } from "../services/historyStorage";
import { DataSourceBadge } from "../components/common/DataSourceBadge";
import { KpiCard } from "../components/common/KpiCard";
import { PortfolioTable } from "../components/dashboard/PortfolioTable";
import { RiskDistributionChart } from "../components/dashboard/RiskDistributionChart";

export function DashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sessionStats, setSessionStats] = useState(() =>
    computeSessionStats(getPredictionHistory())
  );

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.getDashboard();
      setDashboard(data);
      setSessionStats(computeSessionStats(getPredictionHistory()));
    } catch (err) {
      setError(err.message || "Unable to connect to the FastAPI backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-lg border border-stoneborder bg-linen p-5"
            />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-lg border border-stoneborder bg-linen p-6" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-oxide/40 bg-linen p-6 shadow-editorial">
        <h2 className="font-display text-base font-bold text-oxide-deep">
          FastAPI Backend Connection Error
        </h2>
        <p className="mt-1 text-sm text-olive">{error}</p>
        <p className="mt-2 text-xs text-mutedink">
          Ensure the FastAPI server is running at{" "}
          <code className="rounded border border-stoneborder bg-parchment px-1.5 py-0.5 text-olive">
            {api.baseUrl}
          </code>
          .
        </p>
        <button
          type="button"
          onClick={loadDashboard}
          className="mt-4 inline-flex items-center gap-2 rounded-md bg-oxide px-4 py-2 text-sm font-semibold text-linen hover:bg-oxide-hover"
        >
          <RefreshCw className="h-4 w-4" />
          Retry Connection
        </button>
      </div>
    );
  }

  const { summary, model_info, dummy_customers } = dashboard;

  return (
    <div className="space-y-6">
      {/* Executive Provenance Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-stoneborder bg-linen px-5 py-3.5 shadow-editorial">
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-mutedink">
          <DataSourceBadge variant="demo" />
          <span>
            Portfolio KPIs and customer rows use <strong className="text-olive">dummy demonstration records</strong> scored live by{" "}
            <code className="rounded bg-parchment px-1 py-0.5 text-olive">customer_churn_model.pkl</code>.
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DataSourceBadge variant="eda" />
          <DataSourceBadge variant="local" />
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Demo Portfolio Churn Rate"
          value={`${summary.portfolio_churn_rate_pct}%`}
          subtitle={`${summary.portfolio_predicted_churn} of ${summary.total_portfolio_customers} dummy records predicted churn`}
          icon={Users}
          accent="oxide"
        />
        <KpiCard
          title="High-Risk Accounts"
          value={summary.high_risk_count}
          subtitle={`${summary.medium_risk_count} medium · ${summary.low_risk_count} low risk`}
          icon={AlertTriangle}
          accent="gold"
        />
        <KpiCard
          title="Verified Model Accuracy"
          value={`${model_info.verified_test_accuracy_pct}%`}
          subtitle={`Logistic Regression · ${model_info.dataset_customers.toLocaleString()} dataset benchmark`}
          icon={Award}
          accent="sage"
        />
        <KpiCard
          title="Session Predictions"
          value={sessionStats.total}
          subtitle={
            sessionStats.total > 0
              ? `${sessionStats.churnCount} churn · Avg risk ${sessionStats.avgProbabilityPct}%`
              : "Run Predict Churn to record live tests"
          }
          icon={History}
          accent="olive"
        />
      </div>

      {/* Chart + Model Intelligence Dossier */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-lg border border-stoneborder bg-linen p-5 shadow-editorial lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-olive">
                Portfolio Churn Risk Distribution
              </h2>
              <p className="text-xs text-mutedink">
                ML-scored demonstration portfolio segmented by 40% and 70% probability thresholds
              </p>
            </div>
            <DataSourceBadge variant="demo" />
          </div>
          <RiskDistributionChart summary={summary} />
        </div>

        <div className="flex flex-col justify-between rounded-lg border border-stoneborder bg-linen p-5 shadow-editorial">
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-stoneborder pb-3">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-oxide" />
                <h2 className="font-display text-base font-bold text-olive">
                  Model Benchmark
                </h2>
              </div>
              <span className="rounded bg-olive px-2 py-0.5 text-[11px] font-semibold text-gold">
                {model_info.verified_test_accuracy_pct}% Acc.
              </span>
            </div>

            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between border-b border-stoneborder/60 pb-2">
                <dt className="text-mutedink">Algorithm</dt>
                <dd className="font-semibold text-olive">{model_info.algorithm}</dd>
              </div>
              <div className="flex items-center justify-between border-b border-stoneborder/60 pb-2">
                <dt className="text-mutedink">Dataset Baseline Churn</dt>
                <dd className="tabular-nums font-medium text-olive">
                  {model_info.dataset_churn_rate_pct}% ({model_info.dataset_customers.toLocaleString()} rows)
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-stoneborder/60 pb-2">
                <dt className="text-mutedink">Session Avg Probability</dt>
                <dd className="tabular-nums font-medium text-olive">
                  {sessionStats.total > 0 ? `${sessionStats.avgProbabilityPct}%` : "No session runs yet"}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-stoneborder/60 pb-2">
                <dt className="text-mutedink">Feature Pipeline</dt>
                <dd className="tabular-nums font-medium text-olive">
                  {model_info.num_raw_inputs} inputs → {model_info.num_model_features} scaled
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-mutedink">Binary Classification Cut</dt>
                <dd className="tabular-nums font-medium text-olive">
                  {model_info.binary_threshold_pct}%
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-5 flex gap-2.5">
            <Link
              to="/predict"
              className="flex-1 rounded-md bg-oxide px-3 py-2 text-center text-xs font-semibold text-linen transition-colors hover:bg-oxide-hover"
            >
              Evaluate Customer
            </Link>
            <Link
              to="/analytics"
              className="flex-1 rounded-md border border-stoneborder bg-parchment/60 px-3 py-2 text-center text-xs font-semibold text-olive transition-colors hover:bg-parchment"
            >
              EDA Benchmarks
            </Link>
          </div>
        </div>
      </div>

      {/* Dummy Customer Portfolio Table */}
      <PortfolioTable customers={dummy_customers} />
    </div>
  );
}
