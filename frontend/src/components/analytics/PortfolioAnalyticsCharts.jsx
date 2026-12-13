import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";

const TOOLTIP_STYLE = {
  backgroundColor: "#FAF8F1",
  borderRadius: "6px",
  border: "1px solid #DDD8CA",
  color: "#252824",
  fontSize: "12px",
  boxShadow: "0 2px 6px rgba(37, 40, 36, 0.08)",
};

const RISK_COLORS = {
  Low: "#78856B",
  Medium: "#D5AC62",
  High: "#B85C3B",
};

const INTERNET_COLORS = {
  "Fiber optic": "#B85C3B",
  DSL: "#D5AC62",
  No: "#78856B",
};

const CONTRACT_COLORS = {
  Monthly: "#B85C3B",
  "One year": "#D5AC62",
  "Two year": "#78856B",
};

const PAYMENT_SHORT = {
  Manual: "Manual",
  "Bank transfer (automatic)": "Bank Auto",
  "Credit card (automatic)": "Card Auto",
};

function ChartCard({ title, subtitle, legend, children, empty, className = "" }) {
  return (
    <div
      className={`flex flex-col justify-between rounded-lg border border-stoneborder bg-linen p-5 shadow-editorial ${className}`}
    >
      <div>
        <h3 className="font-display text-sm font-bold text-olive">{title}</h3>
        <p className="mt-0.5 text-xs text-mutedink">{subtitle}</p>
      </div>

      <div className="mt-4 h-60 w-full">
        {empty ? (
          <div className="flex h-full items-center justify-center text-xs text-mutedink">
            No data available for this visualization.
          </div>
        ) : (
          children
        )}
      </div>

      {legend && (
        <div className="mt-3 border-t border-stoneborder pt-2.5 text-[11px] text-mutedink">
          {legend}
        </div>
      )}
    </div>
  );
}

function ScatterCustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const pt = payload[0]?.payload;
  if (!pt) return null;

  return (
    <div
      style={TOOLTIP_STYLE}
      className="space-y-1 p-3 text-xs text-olive"
    >
      <p className="font-display font-bold">
        {pt.customer_code} · {pt.customer_name}
      </p>
      <p className="text-mutedink">
        {pt.contract} · {pt.internet_service} · {pt.tenure} mo
      </p>
      <div className="flex items-center justify-between gap-4 border-t border-stoneborder pt-1">
        <span>Monthly Charges:</span>
        <strong className="tabular-nums">${Number(pt.monthly_charges).toFixed(2)}</strong>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span>Churn Probability:</span>
        <strong className="tabular-nums">{Number(pt.churn_probability_pct).toFixed(2)}%</strong>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span>Risk Category:</span>
        <strong>{pt.risk_level}</strong>
      </div>
    </div>
  );
}

export function PortfolioAnalyticsCharts({ portfolioBreakdown }) {
  const byRisk = portfolioBreakdown?.by_risk_level || [];
  const byContract = portfolioBreakdown?.by_contract || [];
  const byTenure = portfolioBreakdown?.by_tenure_group || [];
  const byInternet = portfolioBreakdown?.by_internet_service || [];
  const byPayment = portfolioBreakdown?.by_payment_method || [];
  const scatterRaw = portfolioBreakdown?.charges_vs_probability || [];

  const contractStacked = byContract.map((item) => ({
    ...item,
    retained_count: Math.max(item.total - item.churn_count, 0),
  }));

  const paymentFormatted = byPayment.map((item) => ({
    ...item,
    shortLabel: PAYMENT_SHORT[item.label] || item.label,
  }));

  const scatterLow = scatterRaw.filter((d) => d.risk_level === "Low");
  const scatterMed = scatterRaw.filter((d) => d.risk_level === "Medium");
  const scatterHigh = scatterRaw.filter((d) => d.risk_level === "High");

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* 1. Customer Risk Distribution */}
      <ChartCard
        title="1. Customer Risk Distribution"
        subtitle="Share of the 150 model-scored customers across Low, Medium, and High risk tiers"
        empty={byRisk.length === 0}
        legend={
          <div className="flex flex-wrap items-center gap-4">
            {byRisk.map((r) => (
              <span key={r.label} className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-sm"
                  style={{ backgroundColor: RISK_COLORS[r.label] || "#252824" }}
                />
                <span>
                  {r.label}: <strong className="text-olive">{r.total}</strong> ({r.share_pct}%)
                </span>
              </span>
            ))}
          </div>
        }
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={byRisk}
              dataKey="total"
              nameKey="label"
              cx="50%"
              cy="50%"
              innerRadius={56}
              outerRadius={86}
              paddingAngle={2}
            >
              {byRisk.map((entry) => (
                <Cell
                  key={entry.label}
                  fill={RISK_COLORS[entry.label] || "#252824"}
                  stroke="#FAF8F1"
                  strokeWidth={2}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(value, _name, item) => [
                `${value} customers (${item.payload.share_pct}%)`,
                `${item.payload.label} Risk`,
              ]}
            />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 2. Predicted Churn by Contract Type */}
      <ChartCard
        title="2. Predicted Churn by Contract Type"
        subtitle="Customers predicted to churn (≥50%) vs. stay across contract commitments"
        empty={contractStacked.length === 0}
        legend={
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-oxide" />
              Predicted Churn
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-sage" />
              Predicted Stay
            </span>
          </div>
        }
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={contractStacked} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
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
              formatter={(val, name, item) => [
                `${val} of ${item.payload.total} (${item.payload.churn_rate_pct}% churn rate)`,
                name === "churn_count" ? "Predicted Churn" : "Predicted Stay",
              ]}
            />
            <Bar dataKey="churn_count" stackId="c" fill="#B85C3B" maxBarSize={56} />
            <Bar
              dataKey="retained_count"
              stackId="c"
              fill="#78856B"
              radius={[4, 4, 0, 0]}
              maxBarSize={56}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 3. Average Churn Probability by Contract Type */}
      <ChartCard
        title="3. Average Churn Probability by Contract Type"
        subtitle="Mean Logistic Regression probability across Monthly, One year, and Two year plans"
        empty={byContract.length === 0}
        legend={
          <div className="flex flex-wrap items-center gap-4">
            {byContract.map((c) => (
              <span key={c.label}>
                {c.label}: <strong className="text-olive">{c.avg_probability_pct}%</strong>
              </span>
            ))}
          </div>
        }
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={byContract} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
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
                `${val}% (${item.payload.total} customers)`,
                "Avg Churn Probability",
              ]}
            />
            <Bar dataKey="avg_probability_pct" radius={[4, 4, 0, 0]} maxBarSize={56}>
              {byContract.map((entry) => (
                <Cell
                  key={entry.label}
                  fill={CONTRACT_COLORS[entry.label] || "#252824"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 4. Customer Tenure Distribution */}
      <ChartCard
        title="4. Customer Tenure Distribution"
        subtitle="Count of synthetic portfolio customers across 5 lifecycle tenure cohorts"
        empty={byTenure.length === 0}
        legend={
          <div className="flex flex-wrap items-center gap-3">
            {byTenure.map((t) => (
              <span key={t.label}>
                {t.label}: <strong className="text-olive">{t.total}</strong> ({t.share_pct}%)
              </span>
            ))}
          </div>
        }
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={byTenure} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#DDD8CA" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: "#252824", fontSize: 11, fontWeight: 500 }}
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
              formatter={(val, _n, item) => [
                `${val} customers (${item.payload.share_pct}% of portfolio)`,
                "Cohort Size",
              ]}
            />
            <Bar dataKey="total" fill="#252824" radius={[4, 4, 0, 0]} maxBarSize={48} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 5. Average Churn Probability by Tenure Group */}
      <ChartCard
        title="5. Average Churn Probability by Tenure Group"
        subtitle="Demonstrates declining predicted churn probability as tenure lengthens"
        empty={byTenure.length === 0}
        legend={
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-oxide" />
            <span>Mean predicted churn probability (%) per tenure bracket</span>
          </div>
        }
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={byTenure} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#DDD8CA" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: "#252824", fontSize: 11, fontWeight: 500 }}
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
                `${val}% (${item.payload.churn_count}/${item.payload.total} predicted churn)`,
                "Avg Churn Probability",
              ]}
            />
            <Bar
              dataKey="avg_probability_pct"
              fill="#B85C3B"
              radius={[4, 4, 0, 0]}
              maxBarSize={48}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 6. Churn Probability by Internet Service */}
      <ChartCard
        title="6. Churn Probability by Internet Service"
        subtitle="Average churn probability & binary churn rate across Fiber optic, DSL, and No internet"
        empty={byInternet.length === 0}
        legend={
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-oxide" />
              Avg Churn Probability (%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-gold" />
              Predicted Churn Rate (%)
            </span>
          </div>
        }
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={byInternet} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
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
              formatter={(val, name, item) => [
                `${val}% (${item.payload.total} customers)`,
                name === "avg_probability_pct"
                  ? "Avg Churn Probability"
                  : "Predicted Churn Rate",
              ]}
            />
            <Bar
              dataKey="avg_probability_pct"
              fill="#B85C3B"
              radius={[4, 4, 0, 0]}
              maxBarSize={36}
            />
            <Bar
              dataKey="churn_rate_pct"
              fill="#D5AC62"
              radius={[4, 4, 0, 0]}
              maxBarSize={36}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 7. Average Churn Probability by Payment Method */}
      <ChartCard
        title="7. Average Churn Probability by Payment Method"
        subtitle="Compares Manual payments against automatic Bank Transfer and Credit Card billing"
        empty={paymentFormatted.length === 0}
        legend={
          <div className="flex flex-wrap items-center gap-3">
            {paymentFormatted.map((p) => (
              <span key={p.label}>
                {p.shortLabel}: <strong className="text-olive">{p.avg_probability_pct}%</strong> ({p.total})
              </span>
            ))}
          </div>
        }
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={paymentFormatted} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#DDD8CA" vertical={false} />
            <XAxis
              dataKey="shortLabel"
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
              labelFormatter={(_l, payload) => payload?.[0]?.payload?.label || _l}
              formatter={(val, _n, item) => [
                `${val}% (${item.payload.churn_count}/${item.payload.total} predicted churn)`,
                "Avg Churn Probability",
              ]}
            />
            <Bar dataKey="avg_probability_pct" radius={[4, 4, 0, 0]} maxBarSize={56}>
              {paymentFormatted.map((entry) => (
                <Cell
                  key={entry.label}
                  fill={entry.label === "Manual" ? "#B85C3B" : "#78856B"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 9. Customer Distribution by Internet Service */}
      <ChartCard
        title="8. Customer Distribution by Internet Service"
        subtitle="Portfolio mix across Fiber optic, DSL, and voice-only (No internet) accounts"
        empty={byInternet.length === 0}
        legend={
          <div className="flex flex-wrap items-center gap-4">
            {byInternet.map((i) => (
              <span key={i.label} className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-sm"
                  style={{ backgroundColor: INTERNET_COLORS[i.label] || "#252824" }}
                />
                <span>
                  {i.label}: <strong className="text-olive">{i.total}</strong> ({i.share_pct}%)
                </span>
              </span>
            ))}
          </div>
        }
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={byInternet}
              dataKey="total"
              nameKey="label"
              cx="50%"
              cy="50%"
              innerRadius={56}
              outerRadius={86}
              paddingAngle={2}
            >
              {byInternet.map((entry) => (
                <Cell
                  key={entry.label}
                  fill={INTERNET_COLORS[entry.label] || "#252824"}
                  stroke="#FAF8F1"
                  strokeWidth={2}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(value, _name, item) => [
                `${value} customers (${item.payload.share_pct}%)`,
                item.payload.label,
              ]}
            />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 8. Monthly Charges versus Churn Probability (Full-Width Scatter Plot) */}
      <ChartCard
        className="lg:col-span-2"
        title="9. Monthly Charges vs. Churn Probability (All 150 Scored Customers)"
        subtitle="Scatter plot of monthly billing ($) against Logistic Regression churn probability (%) color-coded by Risk Tier"
        empty={scatterRaw.length === 0}
        legend={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-sage" />
                Low Risk (&lt;40%)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-gold" />
                Medium Risk (40–69.9%)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-oxide" />
                High Risk (≥70%)
              </span>
            </div>
            <span>Dashed reference line indicates 50% binary churn threshold</span>
          </div>
        }
      >
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 10, right: 20, left: -8, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#DDD8CA" />
            <XAxis
              type="number"
              dataKey="monthly_charges"
              name="Monthly Charges"
              domain={[15, 125]}
              tickFormatter={(v) => `$${v}`}
              tick={{ fill: "#252824", fontSize: 11 }}
              axisLine={{ stroke: "#DDD8CA" }}
              tickLine={false}
            />
            <YAxis
              type="number"
              dataKey="churn_probability_pct"
              name="Churn Probability"
              domain={[0, 100]}
              tickFormatter={(v) => `${v}%`}
              tick={{ fill: "#252824", fontSize: 11 }}
              axisLine={{ stroke: "#DDD8CA" }}
              tickLine={false}
            />
            <ZAxis range={[48, 48]} />
            <ReferenceLine y={50} stroke="#252824" strokeDasharray="4 4" strokeOpacity={0.5} />
            <Tooltip content={<ScatterCustomTooltip />} cursor={{ strokeDasharray: "3 3" }} />
            <Legend wrapperStyle={{ fontSize: "11px", color: "#77786E" }} />
            <Scatter name="Low Risk" data={scatterLow} fill="#78856B" fillOpacity={0.85} />
            <Scatter name="Medium Risk" data={scatterMed} fill="#D5AC62" fillOpacity={0.9} />
            <Scatter name="High Risk" data={scatterHigh} fill="#B85C3B" fillOpacity={0.95} />
          </ScatterChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}
