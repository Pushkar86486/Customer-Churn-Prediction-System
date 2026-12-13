import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const DISPLAY_LABELS = {
  Monthly: "Monthly (Month-to-month)",
  "One year": "One year",
  "Two year": "Two year",
};

export function ContractAnalysisChart({ contractBreakdown }) {
  if (!contractBreakdown || contractBreakdown.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-xs text-mutedink">
        No contract analysis data available.
      </div>
    );
  }

  const data = contractBreakdown.map((item) => ({
    ...item,
    displayLabel: item.label === "Monthly" ? "Monthly" : item.label,
    fullLabel: DISPLAY_LABELS[item.label] || item.label,
    retained_count: Math.max(item.total - item.churn_count, 0),
  }));

  return (
    <div className="space-y-4">
      <div className="h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#DDD8CA" vertical={false} />
            <XAxis
              dataKey="displayLabel"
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
              formatter={(value, name, item) => {
                const label =
                  name === "churn_count" ? "Predicted Churn" : "Predicted Retention";
                return [
                  `${value} of ${item.payload.total} (${item.payload.churn_rate_pct}% churn rate)`,
                  label,
                ];
              }}
              labelFormatter={(_label, payload) =>
                payload?.[0]?.payload?.fullLabel || _label
              }
            />
            <Legend
              wrapperStyle={{ fontSize: "11px", color: "#77786E" }}
              formatter={(val) =>
                val === "churn_count" ? "Predicted Churn" : "Predicted Stay"
              }
            />
            <Bar
              dataKey="churn_count"
              stackId="contract"
              fill="#B85C3B"
              radius={[0, 0, 0, 0]}
              maxBarSize={56}
            />
            <Bar
              dataKey="retained_count"
              stackId="contract"
              fill="#78856B"
              radius={[4, 4, 0, 0]}
              maxBarSize={56}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-3 gap-3 border-t border-stoneborder pt-3.5 text-xs">
        {data.map((item) => (
          <div key={item.label} className="rounded-md bg-parchment/55 px-2.5 py-2">
            <p className="font-semibold text-olive">{item.label}</p>
            <p className="tabular-nums text-[11px] text-mutedink">
              {item.total} total · {item.churn_rate_pct}% churn
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
