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

const SESSION_RISK_COLORS = {
  Low: "#78856B",
  Medium: "#D5AC62",
  High: "#B85C3B",
};

const TOOLTIP_STYLE = {
  backgroundColor: "#FAF8F1",
  borderRadius: "6px",
  border: "1px solid #DDD8CA",
  color: "#252824",
  fontSize: "12px",
};

export function DemoSessionCharts({ sessionStats }) {
  const hasSessionData = sessionStats && sessionStats.total > 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="rounded-lg border border-stoneborder bg-linen p-5 shadow-editorial">
        <h3 className="font-display text-sm font-bold text-olive">
          Live Session: Predictions by Risk Tier
        </h3>
        <p className="mt-0.5 text-xs text-mutedink">
          {hasSessionData
            ? `${sessionStats.total} evaluations saved in browser localStorage (Avg probability: ${sessionStats.avgProbabilityPct}%)`
            : "Submit predictions on Predict Churn to populate live browser session metrics"}
        </p>
        <div className="mt-4 h-56 w-full">
          {!hasSessionData ? (
            <div className="flex h-full items-center justify-center rounded-md border border-dashed border-stoneborder bg-parchment/35 text-xs text-mutedink">
              No predictions saved in localStorage yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={sessionStats.byRiskLevel}
                margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#DDD8CA" vertical={false} />
                <XAxis
                  dataKey="label"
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
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(val) => [`${val} predictions`, "Session Count"]}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={52}>
                  {sessionStats.byRiskLevel.map((entry) => (
                    <Cell
                      key={entry.label}
                      fill={SESSION_RISK_COLORS[entry.label] || "#252824"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-stoneborder pt-2.5 text-[11px] text-mutedink">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-sage" />
            Low
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-gold" />
            Medium
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-oxide" />
            High
          </span>
        </div>
      </div>

      <div className="rounded-lg border border-stoneborder bg-linen p-5 shadow-editorial">
        <h3 className="font-display text-sm font-bold text-olive">
          Live Session: Avg Churn Probability by Contract
        </h3>
        <p className="mt-0.5 text-xs text-mutedink">
          {hasSessionData
            ? `Session predicted churn rate: ${sessionStats.churnRatePct}% (${sessionStats.churnCount} of ${sessionStats.total})`
            : "Calculated strictly from your browser's localStorage prediction history"}
        </p>
        <div className="mt-4 h-56 w-full">
          {!hasSessionData || sessionStats.byContract.length === 0 ? (
            <div className="flex h-full items-center justify-center rounded-md border border-dashed border-stoneborder bg-parchment/35 text-xs text-mutedink">
              No session contract breakdown available yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={sessionStats.byContract}
                margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#DDD8CA" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#252824", fontSize: 12, fontWeight: 500 }}
                  axisLine={{ stroke: "#DDD8CA" }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fill: "#77786E", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "#F1EBDD", opacity: 0.6 }}
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(val, _n, item) => [
                    `${val}% (${item.payload.total} session runs)`,
                    "Avg Churn Probability",
                  ]}
                />
                <Bar
                  dataKey="avg_probability_pct"
                  fill="#252824"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={52}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="mt-3 flex items-center gap-2 border-t border-stoneborder pt-2.5 text-[11px] text-mutedink">
          <span className="h-2.5 w-2.5 rounded-sm bg-olive" />
          <span>Browser localStorage session average (%)</span>
        </div>
      </div>
    </div>
  );
}
