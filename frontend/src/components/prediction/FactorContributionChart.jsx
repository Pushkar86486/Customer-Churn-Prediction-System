import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export function FactorContributionChart({ factors }) {
  const chartData = factors.slice(0, 8).map((f) => ({
    name: `${f.label}: ${f.value}`,
    shortLabel: f.label,
    contribution: f.contribution,
    direction: f.direction,
  }));

  return (
    <div className="space-y-3">
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 8, right: 24, left: 16, bottom: 8 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#DDD8CA" horizontal={false} />
            <XAxis
              type="number"
              tick={{ fill: "#77786E", fontSize: 11 }}
              axisLine={{ stroke: "#DDD8CA" }}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="shortLabel"
              width={136}
              tick={{ fill: "#252824", fontSize: 12, fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
            />
            <ReferenceLine x={0} stroke="#252824" strokeOpacity={0.45} />
            <Tooltip
              cursor={{ fill: "#F1EBDD", opacity: 0.6 }}
              contentStyle={{
                backgroundColor: "#FAF8F1",
                borderRadius: "6px",
                border: "1px solid #DDD8CA",
                color: "#252824",
                fontSize: "12px",
              }}
              formatter={(val, _name, item) => [
                `${Number(val) > 0 ? "+" : ""}${Number(val).toFixed(4)} log-odds`,
                item.payload.name,
              ]}
            />
            <Bar dataKey="contribution" radius={[3, 3, 3, 3]} maxBarSize={20}>
              {chartData.map((entry, idx) => (
                <Cell
                  key={idx}
                  fill={
                    entry.contribution > 0
                      ? "#B85C3B"
                      : entry.contribution < 0
                      ? "#78856B"
                      : "#77786E"
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-wrap items-center gap-5 border-t border-stoneborder pt-3 text-xs text-mutedink">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-oxide" />
          Increases churn log-odds
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-sage" />
          Reduces churn log-odds
        </span>
      </div>
    </div>
  );
}
