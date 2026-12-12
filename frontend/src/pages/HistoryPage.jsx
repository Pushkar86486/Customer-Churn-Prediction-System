import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  Download,
  History as HistoryIcon,
  Layers,
  Percent,
  Search,
  Trash2,
} from "lucide-react";
import { DataSourceBadge } from "../components/common/DataSourceBadge";
import { EmptyState } from "../components/common/EmptyState";
import { KpiCard } from "../components/common/KpiCard";
import { HistoryTable } from "../components/history/HistoryTable";
import {
  clearPredictionHistory,
  computeSessionStats,
  deletePredictionFromHistory,
  exportHistoryToCsv,
  getPredictionHistory,
} from "../services/historyStorage";

export function HistoryPage() {
  const [items, setItems] = useState(() => getPredictionHistory());
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("All");
  const [outcomeFilter, setOutcomeFilter] = useState("All");
  const [confirmClear, setConfirmClear] = useState(false);
  const navigate = useNavigate();

  const stats = useMemo(() => computeSessionStats(items), [items]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchesRisk = riskFilter === "All" || item.risk_level === riskFilter;
      const matchesOutcome =
        outcomeFilter === "All" ||
        (outcomeFilter === "Churn" && item.predicted_churn) ||
        (outcomeFilter === "No Churn" && !item.predicted_churn);
      const matchesQuery =
        !query ||
        (item.customer_name || "").toLowerCase().includes(query) ||
        (item.customer_code || "").toLowerCase().includes(query) ||
        (item.notes || "").toLowerCase().includes(query) ||
        (item.input_data?.contract || "").toLowerCase().includes(query) ||
        (item.input_data?.internet_service || "").toLowerCase().includes(query);
      return matchesRisk && matchesOutcome && matchesQuery;
    });
  }, [items, search, riskFilter, outcomeFilter]);

  const handleDelete = (id) => {
    setItems(deletePredictionFromHistory(id));
  };

  const handleClear = () => {
    setItems(clearPredictionHistory());
    setConfirmClear(false);
  };

  const handleView = (item) => {
    navigate(`/results/${item.id}`, { state: { result: item } });
  };

  const handleRetest = (item) => {
    navigate("/predict", {
      state: {
        prefill: {
          ...item.input_data,
          customer_name: item.customer_name || "",
          customer_code: item.customer_code || "",
          notes: item.notes || "",
        },
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-stoneborder bg-linen px-5 py-3.5 shadow-editorial">
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-mutedink">
          <DataSourceBadge variant="local" />
          <span>
            Predictions are persisted in browser <code className="rounded bg-parchment px-1 text-olive">localStorage</code> (scored live by the Logistic Regression backend).
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={items.length === 0}
            onClick={() => exportHistoryToCsv(filtered)}
            className="inline-flex items-center gap-1.5 rounded-md border border-stoneborder bg-parchment/60 px-3 py-1.5 text-xs font-semibold text-olive hover:bg-parchment disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>

          {items.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-oxide/35 bg-oxide/10 px-3 py-1.5 text-xs font-semibold text-oxide-deep hover:bg-oxide/15"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All
            </button>
          )}

          {confirmClear && (
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleClear}
                className="rounded-md bg-oxide px-3 py-1.5 text-xs font-semibold text-linen hover:bg-oxide-hover"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-md border border-stoneborder bg-parchment px-2.5 py-1.5 text-xs font-medium text-olive"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Session KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total Saved Runs"
          value={stats.total}
          subtitle="Stored in browser session"
          icon={Layers}
          accent="olive"
        />
        <KpiCard
          title="Predicted Churn"
          value={stats.churnCount}
          subtitle={`${stats.stayCount} predicted retention`}
          icon={Activity}
          accent="oxide"
        />
        <KpiCard
          title="High Risk (≥70%)"
          value={stats.highRiskCount}
          subtitle={`${stats.mediumRiskCount} medium · ${stats.lowRiskCount} low`}
          icon={AlertTriangle}
          accent="gold"
        />
        <KpiCard
          title="Avg Churn Probability"
          value={`${stats.avgProbabilityPct}%`}
          subtitle="Across saved session runs"
          icon={Percent}
          accent="sage"
        />
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={HistoryIcon}
          title="No Saved Predictions Yet"
          description="Submit a customer evaluation on the Predict Churn page to record real ML predictions here for inspection, retesting, and CSV export."
          actionLabel="Run First Prediction"
          actionTo="/predict"
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-stoneborder bg-linen p-4 shadow-editorial">
            <div className="relative min-w-[220px] flex-1 max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mutedink" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer, code, contract..."
                className="w-full rounded-md border border-stoneborder bg-parchment/50 py-1.5 pl-8 pr-3 text-sm text-olive placeholder:text-mutedink focus:border-oxide focus:bg-linen focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value)}
                className="rounded-md border border-stoneborder bg-parchment/50 px-3 py-1.5 text-sm text-olive focus:border-oxide focus:bg-linen focus:outline-none"
              >
                <option value="All">All Risk Tiers</option>
                <option value="High">High Risk</option>
                <option value="Medium">Medium Risk</option>
                <option value="Low">Low Risk</option>
              </select>

              <select
                value={outcomeFilter}
                onChange={(e) => setOutcomeFilter(e.target.value)}
                className="rounded-md border border-stoneborder bg-parchment/50 px-3 py-1.5 text-sm text-olive focus:border-oxide focus:bg-linen focus:outline-none"
              >
                <option value="All">All Outcomes</option>
                <option value="Churn">Churn</option>
                <option value="No Churn">No Churn</option>
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No Matching Records"
              description="Adjust your search query or risk/outcome filters to view saved predictions."
            />
          ) : (
            <HistoryTable
              items={filtered}
              onView={handleView}
              onRetest={handleRetest}
              onDelete={handleDelete}
            />
          )}
        </>
      )}
    </div>
  );
}
