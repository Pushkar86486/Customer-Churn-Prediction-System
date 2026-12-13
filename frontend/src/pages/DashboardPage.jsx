import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  Cpu,
  Percent,
  RefreshCw,
  Users,
} from "lucide-react";
import { api } from "../services/api";
import { computeSessionStats, getPredictionHistory } from "../services/historyStorage";
import { DataSourceBadge } from "../components/common/DataSourceBadge";
import { KpiCard } from "../components/common/KpiCard";
import { ContractAnalysisChart } from "../components/dashboard/ContractAnalysisChart";
import { PortfolioTable } from "../components/dashboard/PortfolioTable";
import { RiskDistributionChart } from "../components/dashboard/RiskDistributionChart";
import { TenureAnalysisChart } from "../components/dashboard/TenureAnalysisChart";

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

  const {
    summary,
    model_info,
    contract_breakdown,
    tenure_breakdown,
    dummy_customers,
  } = dashboard;

  return (
    <div className="space-y-6">
      {/* Executive Data Provenance Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-stoneborder bg-linen px-5 py-3.5 shadow-editorial">
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-mutedink">
          <DataSourceBadge variant="demo" />
          <span>
            Portfolio KPIs &amp; charts reflect{" "}
            <strong className="text-olive">
              {summary.total_portfolio_customers} synthetic profiles
            </strong>{" "}
            scored live by{" "}
            <code className="rounded bg-parchment px-1 py-0.5 text-olive">
              customer_churn_model.pkl
            </code>
            .
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DataSourceBadge variant="eda" />
          <DataSourceBadge variant="local" />
        </div>
      </div>

      {/* 4 Portfolio KPI Cards (from 150 scored synthetic customers) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total Portfolio Customers"
          value={summary.total_portfolio_customers}
          subtitle="Synthetic demo records scored by ML"
          icon={Users}
          accent="olive"
        />
        <KpiCard
          title="Predicted Churn Customers"
          value={summary.portfolio_predicted_churn}
          subtitle={`${summary.total_portfolio_customers - summary.portfolio_predicted_churn} predicted stay (≥50% threshold)`}
          icon={AlertTriangle}
          accent="oxide"
        />
        <KpiCard
          title="Portfolio Predicted Churn Rate"
          value={`${summary.portfolio_churn_rate_pct}%`}
          subtitle={`${summary.high_risk_count} high · ${summary.medium_risk_count} medium · ${summary.low_risk_count} low`}
          icon={Activity}
          accent="gold"
        />
        <KpiCard
          title="Average Churn Probability"
          value={`${summary.portfolio_avg_probability_pct}%`}
          subtitle="Mean Logistic Regression risk score"
          icon={Percent}
          accent="sage"
        />
      </div>

      {/* Row 2: Risk Distribution + Model Benchmark & Session Separation */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-lg border border-stoneborder bg-linen p-5 shadow-editorial lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-olive">
                Portfolio Risk Distribution
              </h2>
              <p className="text-xs text-mutedink">
                Customer counts &amp; shares across Low (&lt;40%), Medium (40–69.9%), and High (≥70%) risk tiers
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
                  Original Model &amp; Session
                </h2>
              </div>
              <span className="rounded bg-olive px-2 py-0.5 text-[11px] font-semibold text-gold">
                {model_info.verified_test_accuracy_pct}% Acc.
              </span>
            </div>

            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between border-b border-stoneborder/60 pb-2">
                <dt className="text-mutedink">Trained Model</dt>
                <dd className="font-semibold text-olive">{model_info.algorithm}</dd>
              </div>
              <div className="flex items-center justify-between border-b border-stoneborder/60 pb-2">
                <dt className="text-mutedink">Original Dataset Benchmark</dt>
                <dd className="tabular-nums font-medium text-olive">
                  {model_info.dataset_churn_rate_pct}% churn ({model_info.dataset_customers.toLocaleString()} rows)
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-stoneborder/60 pb-2">
                <dt className="text-mutedink">Verified Test Accuracy</dt>
                <dd className="tabular-nums font-semibold text-sage-deep">
                  {model_info.verified_test_accuracy_pct}%
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-stoneborder/60 pb-2">
                <dt className="text-mutedink">User Session (localStorage)</dt>
                <dd className="tabular-nums font-medium text-olive">
                  {sessionStats.total} predictions
                  {sessionStats.total > 0 ? ` (${sessionStats.avgProbabilityPct}% avg)` : ""}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-mutedink">Feature Space</dt>
                <dd className="tabular-nums font-medium text-olive">
                  {model_info.num_raw_inputs} inputs → {model_info.num_model_features} encoded
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-5 flex gap-2.5">
            <Link
              to="/predict"
              className="flex-1 rounded-md bg-oxide px-3 py-2 text-center text-xs font-semibold text-linen transition-colors hover:bg-oxide-hover"
            >
              Predict Churn
            </Link>
            <Link
              to="/analytics"
              className="flex-1 rounded-md border border-stoneborder bg-parchment/60 px-3 py-2 text-center text-xs font-semibold text-olive transition-colors hover:bg-parchment"
            >
              Full Analytics
            </Link>
          </div>
        </div>
      </div>

      {/* Row 3: Contract Analysis + Tenure Analysis */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-stoneborder bg-linen p-5 shadow-editorial">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-olive">
                Contract Type Analysis
              </h2>
              <p className="text-xs text-mutedink">
                Predicted churn vs. retention across Monthly, One year, and Two year contracts
              </p>
            </div>
            <DataSourceBadge variant="demo" />
          </div>
          <ContractAnalysisChart contractBreakdown={contract_breakdown} />
        </div>

        <div className="rounded-lg border border-stoneborder bg-linen p-5 shadow-editorial">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-olive">
                Tenure Group Analysis
              </h2>
              <p className="text-xs text-mutedink">
                Customer distribution &amp; average predicted churn probability by tenure cohort
              </p>
            </div>
            <DataSourceBadge variant="demo" />
          </div>
          <TenureAnalysisChart tenureBreakdown={tenure_breakdown} />
        </div>
      </div>

      {/* Row 4: Searchable, Filterable, Sortable, Paginated 150-Customer Table */}
      <PortfolioTable customers={dummy_customers} />
    </div>
  );
}
