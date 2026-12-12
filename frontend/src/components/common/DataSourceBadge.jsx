export function DataSourceBadge({ variant = "ml" }) {
  const config = {
    ml: {
      label: "Live Logistic Regression",
      classes: "border-oxide/30 bg-oxide/10 text-oxide-deep",
    },
    demo: {
      label: "Demo Portfolio · Dummy Profiles (ML-Scored)",
      classes: "border-stoneborder bg-parchment text-olive",
    },
    eda: {
      label: "Dataset EDA Benchmark · 7,043 Customers",
      classes: "border-olive/20 bg-olive/5 text-olive",
    },
    local: {
      label: "Session Storage · localStorage",
      classes: "border-gold/45 bg-gold/15 text-gold-deep",
    },
  };

  const selected = config[variant] || config.ml;

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-[11px] font-medium ${selected.classes}`}
    >
      {selected.label}
    </span>
  );
}
