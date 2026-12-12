import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight, Search } from "lucide-react";
import { DataSourceBadge } from "../common/DataSourceBadge";
import { RiskBadge } from "../common/RiskBadge";

export function PortfolioTable({ customers }) {
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("All");
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return customers.filter((c) => {
      const matchesRisk = riskFilter === "All" || c.risk_level === riskFilter;
      const matchesQuery =
        !query ||
        c.customer_name.toLowerCase().includes(query) ||
        c.customer_code.toLowerCase().includes(query) ||
        c.segment.toLowerCase().includes(query);
      return matchesRisk && matchesQuery;
    });
  }, [customers, search, riskFilter]);

  const handleLoadInPredictor = (customer) => {
    navigate("/predict", {
      state: {
        prefill: {
          ...customer.input_data,
          customer_name: customer.customer_name,
          customer_code: customer.customer_code,
          notes: `Loaded from Demo Portfolio (${customer.segment})`,
        },
      },
    });
  };

  return (
    <div className="rounded-lg border border-stoneborder bg-linen shadow-editorial">
      <div className="flex flex-col gap-3 border-b border-stoneborder p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-base font-bold text-olive">
              Demonstration Customer Portfolio
            </h2>
            <DataSourceBadge variant="demo" />
          </div>
          <p className="mt-1 text-xs text-mutedink">
            12 realistic dummy customer profiles evaluated live by the trained Logistic Regression model.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mutedink" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, code, segment..."
              className="w-56 rounded-md border border-stoneborder bg-parchment/50 py-1.5 pl-8 pr-3 text-xs text-olive placeholder:text-mutedink focus:border-oxide focus:bg-linen focus:outline-none sm:text-sm"
            />
          </div>

          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="rounded-md border border-stoneborder bg-parchment/50 px-3 py-1.5 text-xs text-olive focus:border-oxide focus:bg-linen focus:outline-none sm:text-sm"
          >
            <option value="All">All Risk Tiers</option>
            <option value="High">High Risk</option>
            <option value="Medium">Medium Risk</option>
            <option value="Low">Low Risk</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-stoneborder text-left text-sm">
          <thead className="bg-parchment/70 text-[11px] font-semibold uppercase tracking-[0.06em] text-mutedink">
            <tr>
              <th className="px-5 py-3">Customer</th>
              <th className="px-4 py-3">Contract & Services</th>
              <th className="px-4 py-3">Tenure</th>
              <th className="px-4 py-3">Monthly</th>
              <th className="px-4 py-3">Churn Prob.</th>
              <th className="px-4 py-3">Prediction</th>
              <th className="px-4 py-3">Risk Tier</th>
              <th className="px-5 py-3 text-right">Evaluate</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stoneborder/70 bg-linen">
            {filtered.map((c) => (
              <tr
                key={c.id}
                className="transition-colors hover:bg-parchment/45"
              >
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-olive">{c.customer_name}</p>
                  <p className="text-xs text-mutedink">
                    {c.customer_code} · {c.segment}
                  </p>
                </td>
                <td className="px-4 py-3.5 text-xs text-mutedink">
                  <p className="font-medium text-olive">{c.input_data.contract}</p>
                  <p>
                    {c.input_data.internet_service} · {c.input_data.payment_method}
                  </p>
                </td>
                <td className="tabular-nums px-4 py-3.5 text-xs font-medium text-olive">
                  {c.input_data.tenure} mo
                </td>
                <td className="tabular-nums px-4 py-3.5 text-xs font-medium text-olive">
                  ${c.input_data.monthly_charges.toFixed(2)}
                </td>
                <td className="tabular-nums px-4 py-3.5 font-display text-sm font-bold text-olive">
                  {c.churn_probability_pct.toFixed(2)}%
                </td>
                <td className="px-4 py-3.5">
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
                <td className="px-4 py-3.5">
                  <RiskBadge riskLevel={c.risk_level} />
                </td>
                <td className="px-5 py-3.5 text-right">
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
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-5 py-10 text-center text-sm text-mutedink">
                  No demonstration customers match your search or risk filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
