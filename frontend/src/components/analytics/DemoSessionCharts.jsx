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

export function DemoSessionCharts({ portfolioBreakdown, sessionStats }) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="rounded-lg border border-stoneborder bg-linen p-5 shadow-editorial">
        <h3 className="font-display text-sm font-bold text-olive">
          Demo Portfolio: Avg Churn Probability by Contract
        </h3>
        <p className="mt-0.5 text-xs text-mutedink">
          12 dummy profiles scored live by Logistic Regression
        </p>
        <div className="mt-4 h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={portfolioBreakdown.by_contract}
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
                }}
                formatter={(val) => [`${val}%`, "Avg Churn Probability"]}
              />
              <Bar
                dataKey="avg_probability_pct"
                fill="#252824"
                radius={[4, 4, 0, 0]}
                maxBarSize={52}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-3 flex items-center gap-2 border-t border-stoneborder pt-2.5 text-[11px] text-mutedink">
          <span className="h-2.5 w-2.5 rounded-sm bg-olive" />
          <span>Mean predicted churn probability (%) across dummy portfolio</span>
        </div>
      </div>

      <div className="rounded-lg border border-stoneborder bg-linen p-5 shadow-editorial">
        <h3 className="font-display text-sm font-bold text-olive">
          Live Browser Session: Predictions by Risk Tier
        </h3>
        <p className="mt-0.5 text-xs text-mutedink">
          {sessionStats.total > 0
            ? `${sessionStats.total} evaluations saved in localStorage (Avg risk: ${sessionStats.avgProbabilityPct}%)`
            : "Run predictions in Predict Churn to populate live session metrics"}
        </p>
        <div className="mt-4 h-56 w-full">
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
                contentStyle={{
                  backgroundColor: "#FAF8F1",
                  borderRadius: "6px",
                  border: "1px solid #DDD8CA",
                  color: "#252824",
                  fontSize: "12px",
                }}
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
    </div>
  );
}
