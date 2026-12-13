import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export function TenureAnalysisChart({ tenureBreakdown }) {
  if (!tenureBreakdown || tenureBreakdown.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-xs text-mutedink">
        No tenure analysis data available.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={tenureBreakdown}
            margin={{ top: 10, right: 8, left: -16, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#DDD8CA" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: "#252824", fontSize: 11, fontWeight: 500 }}
              axisLine={{ stroke: "#DDD8CA" }}
              tickLine={false}
            />
            <YAxis
              yAxisId="left"
              allowDecimals={false}
              tick={{ fill: "#77786E", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              domain={[0, 100]}
              tickFormatter={(v) => `${v}%`}
              tick={{ fill: "#B85C3B", fontSize: 11 }}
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
              formatter={(value, name) =>
                name === "avg_probability_pct"
                  ? [`${value}%`, "Avg Churn Probability"]
                  : [`${value} customers`, "Customer Count"]
              }
            />
            <Legend
              wrapperStyle={{ fontSize: "11px", color: "#77786E" }}
              formatter={(val) =>
                val === "avg_probability_pct"
                  ? "Avg Churn Probability (%)"
                  : "Customers in Group"
              }
            />
            <Bar
              yAxisId="left"
              dataKey="total"
              fill="#252824"
              radius={[4, 4, 0, 0]}
              maxBarSize={42}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="avg_probability_pct"
              stroke="#B85C3B"
              strokeWidth={2.5}
              dot={{ r: 4, fill: "#B85C3B", stroke: "#FAF8F1", strokeWidth: 1.5 }}
              activeDot={{ r: 5 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-stoneborder pt-3.5 text-[11px] sm:grid-cols-5">
        {tenureBreakdown.map((item) => (
          <div key={item.label} className="rounded-md bg-parchment/55 px-2.5 py-1.5">
            <p className="font-semibold text-olive">{item.label}</p>
            <p className="tabular-nums text-mutedink">
              {item.total} · {item.avg_probability_pct}% avg
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
