import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const RISK_META = [
  { key: "Low", label: "Low Risk (<40%)", color: "#78856B" },
  { key: "Medium", label: "Medium Risk (40–69.9%)", color: "#D5AC62" },
  { key: "High", label: "High Risk (≥70%)", color: "#B85C3B" },
];

export function RiskDistributionChart({ summary }) {
  const total = Math.max(summary.total_portfolio_customers || 0, 1);
  const counts = {
    Low: summary.low_risk_count || 0,
    Medium: summary.medium_risk_count || 0,
    High: summary.high_risk_count || 0,
  };

  const data = RISK_META.map((item) => ({
    name: item.key,
    fullLabel: item.label,
    count: counts[item.key],
    sharePct: Number(((counts[item.key] / total) * 100).toFixed(1)),
    color: item.color,
  }));

  if (!summary || summary.total_portfolio_customers === 0) {
    return (
      <div className="flex h-60 items-center justify-center text-xs text-mutedink">
        No portfolio risk data available.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#DDD8CA" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: "#252824", fontSize: 12, fontWeight: 500 }}
              axisLine={{ stroke: "#DDD8CA" }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: "#77786E", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "#F1EBDD", opacity: 0.6 }}
              contentStyle={{
                backgroundColor: "#FAF8F1",
                borderRadius: "6px",
                border: "1px solid #DDD8CA",
                color: "#252824",
                fontSize: "12px",
                boxShadow: "0 2px 6px rgba(37, 40, 36, 0.08)",
              }}
              formatter={(value, _name, item) => [
                `${value} customers (${item.payload.sharePct}%)`,
                item.payload.fullLabel,
              ]}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={64}>
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-3 gap-3 border-t border-stoneborder pt-3.5">
        {data.map((item) => (
          <div key={item.name} className="flex items-center gap-2.5 text-xs">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-sm"
              style={{ backgroundColor: item.color }}
            />
            <div className="min-w-0">
              <p className="truncate font-medium text-olive">{item.name} Risk</p>
              <p className="tabular-nums text-[11px] text-mutedink">
                {item.count} ({item.sharePct}%)
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
