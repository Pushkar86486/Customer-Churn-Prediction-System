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

export function ModelComparisonChart({ models }) {
  return (
    <div className="space-y-3">
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={models} margin={{ top: 10, right: 16, left: -14, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#DDD8CA" vertical={false} />
            <XAxis
              dataKey="model"
              tick={{ fill: "#252824", fontSize: 12, fontWeight: 500 }}
              axisLine={{ stroke: "#DDD8CA" }}
              tickLine={false}
            />
            <YAxis
              domain={[60, 85]}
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
              formatter={(val, _name, item) => [
                `${val}% accuracy (Precision ${item.payload.precision_churn}, Recall ${item.payload.recall_churn})`,
                item.payload.selected ? "Selected Production Model" : "Evaluated Candidate",
              ]}
            />
            <Bar dataKey="accuracy_pct" radius={[4, 4, 0, 0]} maxBarSize={64}>
              {models.map((entry) => (
                <Cell
                  key={entry.model}
                  fill={entry.selected ? "#B85C3B" : "#78856B"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-wrap items-center gap-5 border-t border-stoneborder pt-3 text-xs text-mutedink">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-oxide" />
          Selected Model (Logistic Regression · 79.42%)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-sage" />
          Candidate Baselines
        </span>
      </div>
    </div>
  );
}
