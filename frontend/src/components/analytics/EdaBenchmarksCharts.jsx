import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function SegmentChart({ title, subtitle, data, barColor, legendLabel }) {
  return (
    <div className="rounded-lg border border-stoneborder bg-linen p-5 shadow-editorial">
      <h3 className="font-display text-sm font-bold text-olive">{title}</h3>
      <p className="mt-0.5 text-xs text-mutedink">{subtitle}</p>
      <div className="mt-4 h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#DDD8CA" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: "#252824", fontSize: 11, fontWeight: 500 }}
              axisLine={{ stroke: "#DDD8CA" }}
              tickLine={false}
            />
            <YAxis
              domain={[0, 50]}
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
                `${val}% (${item.payload.note})`,
                "EDA Churn Rate",
              ]}
            />
            <Bar dataKey="churn_rate_pct" fill={barColor} radius={[4, 4, 0, 0]} maxBarSize={48} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 flex items-center gap-2 border-t border-stoneborder pt-2.5 text-[11px] text-mutedink">
        <span
          className="h-2.5 w-2.5 rounded-sm"
          style={{ backgroundColor: barColor }}
        />
        <span>{legendLabel}</span>
      </div>
    </div>
  );
}

export function EdaBenchmarksCharts({ eda }) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <SegmentChart
        title="Churn Rate by Contract Type"
        subtitle="Monthly contracts show ~43% churn vs. 3% for Two-year"
        data={eda.by_contract}
        barColor="#B85C3B"
        legendLabel="Original dataset churn % by contract"
      />
      <SegmentChart
        title="Churn Rate by Internet Service"
        subtitle="Fiber optic users exhibit ~42% churn vs. ~19% for DSL"
        data={eda.by_internet_service}
        barColor="#D5AC62"
        legendLabel="Original dataset churn % by internet tier"
      />
      <SegmentChart
        title="Churn Rate by Payment Method"
        subtitle="Manual payers (~35%) vs. automatic methods (<10%)"
        data={eda.by_payment_method}
        barColor="#78856B"
        legendLabel="Original dataset churn % by billing channel"
      />
    </div>
  );
}
