import { Eye, SlidersHorizontal, Trash2 } from "lucide-react";
import { RiskBadge } from "../common/RiskBadge";

export function HistoryTable({ items, onView, onRetest, onDelete }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-stoneborder bg-linen shadow-editorial">
      <table className="min-w-full divide-y divide-stoneborder text-left text-sm">
        <thead className="bg-parchment/70 text-[11px] font-semibold uppercase tracking-[0.06em] text-mutedink">
          <tr>
            <th className="px-5 py-3">Customer &amp; Timestamp</th>
            <th className="px-4 py-3">Plan &amp; Billing</th>
            <th className="px-4 py-3">Tenure / Monthly</th>
            <th className="px-4 py-3">Churn Prob.</th>
            <th className="px-4 py-3">Outcome</th>
            <th className="px-4 py-3">Confidence</th>
            <th className="px-4 py-3">Risk Tier</th>
            <th className="px-5 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stoneborder/70 bg-linen">
          {items.map((item) => (
            <tr key={item.id} className="transition-colors hover:bg-parchment/45">
              <td className="px-5 py-3.5">
                <p className="font-semibold text-olive">
                  {item.customer_name || "Unnamed Customer"}
                  {item.customer_code ? (
                    <span className="ml-1.5 font-sans text-xs font-normal text-mutedink">
                      ({item.customer_code})
                    </span>
                  ) : null}
                </p>
                <p className="text-xs text-mutedink">
                  {new Date(item.created_at).toLocaleString()}
                </p>
              </td>
              <td className="px-4 py-3.5 text-xs text-mutedink">
                <p className="font-medium text-olive">{item.input_data?.contract}</p>
                <p>
                  {item.input_data?.internet_service} · {item.input_data?.payment_method}
                </p>
              </td>
              <td className="tabular-nums px-4 py-3.5 text-xs text-olive">
                <p className="font-medium">{item.input_data?.tenure} mo</p>
                <p className="text-mutedink">
                  ${Number(item.input_data?.monthly_charges || 0).toFixed(2)}/mo
                </p>
              </td>
              <td className="tabular-nums px-4 py-3.5 font-display text-sm font-bold text-olive">
                {Number(item.churn_probability_pct).toFixed(2)}%
              </td>
              <td className="px-4 py-3.5">
                <span
                  className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${
                    item.predicted_churn
                      ? "border-oxide/30 bg-oxide/10 text-oxide-deep"
                      : "border-sage/30 bg-sage/10 text-sage-deep"
                  }`}
                >
                  {item.prediction_label}
                </span>
              </td>
              <td className="tabular-nums px-4 py-3.5 text-xs font-medium text-olive">
                {Number(item.confidence_pct).toFixed(2)}%
              </td>
              <td className="px-4 py-3.5">
                <RiskBadge riskLevel={item.risk_level} />
              </td>
              <td className="px-5 py-3.5 text-right">
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onView(item)}
                    className="rounded-md p-1.5 text-mutedink transition-colors hover:bg-parchment hover:text-olive"
                    title="Inspect Full Result"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRetest(item)}
                    className="rounded-md p-1.5 text-mutedink transition-colors hover:bg-parchment hover:text-oxide"
                    title="Re-test in Predictor"
                  >
                    <SlidersHorizontal className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    className="rounded-md p-1.5 text-mutedink transition-colors hover:bg-oxide/10 hover:text-oxide-deep"
                    title="Delete Record"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
