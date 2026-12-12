export function RiskBadge({ riskLevel }) {
  const styles = {
    High: "border-oxide/35 bg-oxide/10 text-oxide-deep",
    Medium: "border-gold/50 bg-gold/15 text-gold-deep",
    Low: "border-sage/35 bg-sage/15 text-sage-deep",
  };

  const dots = {
    High: "bg-oxide",
    Medium: "bg-gold",
    Low: "bg-sage",
  };

  const cls = styles[riskLevel] || "border-stoneborder bg-parchment text-mutedink";
  const dotCls = dots[riskLevel] || "bg-mutedink";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-medium ${cls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotCls}`} />
      {riskLevel} Risk
    </span>
  );
}
