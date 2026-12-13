import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";
import { DataSourceBadge } from "../common/DataSourceBadge";
import { RiskBadge } from "../common/RiskBadge";

const RISK_ORDER = { Low: 1, Medium: 2, High: 3 };

function SortHeader({ label, sortKey, activeSort, onToggle }) {
  const isActive = activeSort.key === sortKey;
  return (
    <button
      type="button"
      onClick={() => onToggle(sortKey)}
      className="inline-flex items-center gap-1 font-semibold uppercase tracking-[0.06em] text-mutedink transition-colors hover:text-olive"
    >
      <span>{label}</span>
      {isActive ? (
        activeSort.dir === "asc" ? (
          <ArrowUp className="h-3 w-3 text-oxide" />
        ) : (
          <ArrowDown className="h-3 w-3 text-oxide" />
        )
      ) : (
        <ArrowUpDown className="h-3 w-3 opacity-50" />
      )}
    </button>
  );
}

export function PortfolioTable({ customers }) {
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("All");
  const [contractFilter, setContractFilter] = useState("All");
  const [sort, setSort] = useState({ key: "churn_probability_pct", dir: "desc" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const navigate = useNavigate();

  const filteredAndSorted = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = customers.filter((c) => {
      const matchesRisk = riskFilter === "All" || c.risk_level === riskFilter;
      const matchesContract =
        contractFilter === "All" || c.input_data.contract === contractFilter;
      const matchesQuery =
        !query ||
        c.customer_name.toLowerCase().includes(query) ||
        c.customer_code.toLowerCase().includes(query) ||
        c.segment.toLowerCase().includes(query) ||
        c.input_data.internet_service.toLowerCase().includes(query) ||
        c.input_data.payment_method.toLowerCase().includes(query);
      return matchesRisk && matchesContract && matchesQuery;
    });

    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sort.key) {
        case "customer_code":
          cmp = a.customer_code.localeCompare(b.customer_code);
          break;
        case "contract":
          cmp = a.input_data.contract.localeCompare(b.input_data.contract);
          break;
        case "tenure":
          cmp = a.input_data.tenure - b.input_data.tenure;
          break;
        case "monthly_charges":
          cmp = a.input_data.monthly_charges - b.input_data.monthly_charges;
          break;
        case "risk_level":
          cmp = (RISK_ORDER[a.risk_level] || 0) - (RISK_ORDER[b.risk_level] || 0);
          break;
        case "churn_probability_pct":
        default:
          cmp = a.churn_probability_pct - b.churn_probability_pct;
          break;
      }
      return sort.dir === "asc" ? cmp : -cmp;
    });

    return sorted;
  }, [customers, search, riskFilter, contractFilter, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize));

  useEffect(() => {
    setPage(1);
  }, [search, riskFilter, contractFilter, pageSize]);

  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageItems = filteredAndSorted.slice(startIdx, startIdx + pageSize);

  const handleSortToggle = (key) => {
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "desc" }
    );
  };

  const handleLoadInPredictor = (customer) => {
    navigate("/predict", {
      state: {
        prefill: {
          ...customer.input_data,
          customer_name: customer.customer_name,
          customer_code: customer.customer_code,
          notes: `Loaded from Synthetic Demo Portfolio (${customer.segment})`,
        },
      },
    });
  };

  return (
    <div className="rounded-lg border border-stoneborder bg-linen shadow-editorial">
      <div className="flex flex-col gap-3 border-b border-stoneborder p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-base font-bold text-olive">
              Synthetic Demo Customer Portfolio
            </h2>
            <DataSourceBadge variant="demo" />
          </div>
          <p className="mt-1 text-xs text-mutedink">
            {customers.length} synthetic customer profiles scored live by the original Logistic Regression model.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mutedink" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, name, service..."
              className="w-52 rounded-md border border-stoneborder bg-parchment/50 py-1.5 pl-8 pr-3 text-xs text-olive placeholder:text-mutedink focus:border-oxide focus:bg-linen focus:outline-none sm:text-sm"
            />
          </div>

          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            aria-label="Filter by risk category"
            className="rounded-md border border-stoneborder bg-parchment/50 px-3 py-1.5 text-xs text-olive focus:border-oxide focus:bg-linen focus:outline-none sm:text-sm"
          >
            <option value="All">All Risk Tiers</option>
            <option value="High">High Risk</option>
            <option value="Medium">Medium Risk</option>
            <option value="Low">Low Risk</option>
          </select>

          <select
            value={contractFilter}
            onChange={(e) => setContractFilter(e.target.value)}
            aria-label="Filter by contract type"
            className="rounded-md border border-stoneborder bg-parchment/50 px-3 py-1.5 text-xs text-olive focus:border-oxide focus:bg-linen focus:outline-none sm:text-sm"
          >
            <option value="All">All Contracts</option>
            <option value="Monthly">Monthly</option>
            <option value="One year">One year</option>
            <option value="Two year">Two year</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-stoneborder text-left text-sm">
          <thead className="bg-parchment/70 text-[11px]">
            <tr>
              <th className="px-5 py-3">
                <SortHeader
                  label="Customer ID"
                  sortKey="customer_code"
                  activeSort={sort}
                  onToggle={handleSortToggle}
                />
              </th>
              <th className="px-4 py-3">
                <SortHeader
                  label="Contract"
                  sortKey="contract"
                  activeSort={sort}
                  onToggle={handleSortToggle}
                />
              </th>
              <th className="px-4 py-3">
                <SortHeader
                  label="Tenure"
                  sortKey="tenure"
                  activeSort={sort}
                  onToggle={handleSortToggle}
                />
              </th>
              <th className="px-4 py-3">
                <SortHeader
                  label="Monthly Charges"
                  sortKey="monthly_charges"
                  activeSort={sort}
                  onToggle={handleSortToggle}
                />
              </th>
              <th className="px-4 py-3">
                <SortHeader
                  label="Churn Prob."
                  sortKey="churn_probability_pct"
                  activeSort={sort}
                  onToggle={handleSortToggle}
                />
              </th>
              <th className="px-4 py-3 font-semibold uppercase tracking-[0.06em] text-mutedink">
                Prediction
              </th>
              <th className="px-4 py-3">
                <SortHeader
                  label="Risk Category"
                  sortKey="risk_level"
                  activeSort={sort}
                  onToggle={handleSortToggle}
                />
              </th>
              <th className="px-5 py-3 text-right font-semibold uppercase tracking-[0.06em] text-mutedink">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stoneborder/70 bg-linen">
            {pageItems.map((c) => (
              <tr
                key={c.id}
                className="transition-colors hover:bg-parchment/45"
              >
                <td className="px-5 py-3">
                  <p className="font-semibold text-olive">
                    {c.customer_code}{" "}
                    <span className="font-normal text-mutedink">· {c.customer_name}</span>
                  </p>
                  <p className="text-xs text-mutedink">{c.segment}</p>
                </td>
                <td className="px-4 py-3 text-xs">
                  <p className="font-medium text-olive">{c.input_data.contract}</p>
                  <p className="text-mutedink">
                    {c.input_data.internet_service} · {c.input_data.payment_method}
                  </p>
                </td>
                <td className="tabular-nums px-4 py-3 text-xs font-medium text-olive">
                  {c.input_data.tenure} mo
                </td>
                <td className="tabular-nums px-4 py-3 text-xs font-medium text-olive">
                  ${c.input_data.monthly_charges.toFixed(2)}
                </td>
                <td className="tabular-nums px-4 py-3 font-display text-sm font-bold text-olive">
                  {c.churn_probability_pct.toFixed(2)}%
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${
                      c.predicted_churn
                        ? "border-oxide/30 bg-oxide/10 text-oxide-deep"
                        : "border-sage/30 bg-sage/10 text-sage-deep"
                    }`}
                  >
                    {c.prediction_label}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <RiskBadge riskLevel={c.risk_level} />
                </td>
                <td className="px-5 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleLoadInPredictor(c)}
                    className="inline-flex items-center gap-1 rounded-md border border-stoneborder bg-parchment/50 px-2.5 py-1 text-xs font-medium text-olive transition-colors hover:border-oxide hover:bg-oxide hover:text-linen"
                  >
                    <span>Load</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
            {pageItems.length === 0 && (
              <tr>
                <td colSpan={8} className="px-5 py-10 text-center text-sm text-mutedink">
                  No synthetic customers match your search or filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stoneborder px-5 py-3.5 text-xs text-mutedink">
        <div className="flex items-center gap-3">
          <span className="tabular-nums">
            Showing{" "}
            <strong className="text-olive">
              {filteredAndSorted.length === 0 ? 0 : startIdx + 1}
            </strong>
            –
            <strong className="text-olive">
              {Math.min(startIdx + pageSize, filteredAndSorted.length)}
            </strong>{" "}
            of <strong className="text-olive">{filteredAndSorted.length}</strong>{" "}
            customers
          </span>

          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            aria-label="Rows per page"
            className="rounded border border-stoneborder bg-parchment/50 px-2 py-1 text-xs text-olive focus:border-oxide focus:outline-none"
          >
            <option value={10}>10 / page</option>
            <option value={15}>15 / page</option>
            <option value={25}>25 / page</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-md border border-stoneborder bg-parchment/50 px-2.5 py-1 font-medium text-olive hover:bg-parchment disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>

          <span className="tabular-nums px-2 font-medium text-olive">
            Page {safePage} of {totalPages}
          </span>

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-md border border-stoneborder bg-parchment/50 px-2.5 py-1 font-medium text-olive hover:bg-parchment disabled:cursor-not-allowed disabled:opacity-45"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
