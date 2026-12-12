export function KpiCard({ title, value, subtitle, icon: Icon, accent = "oxide" }) {
  const accentMap = {
    oxide: "border-oxide/25 bg-oxide/10 text-oxide",
    sage: "border-sage/30 bg-sage/15 text-sage-deep",
    gold: "border-gold/45 bg-gold/15 text-gold-deep",
    olive: "border-stoneborder bg-parchment text-olive",
  };

  return (
    <div className="rounded-lg border border-stoneborder bg-linen p-5 shadow-editorial">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-mutedink">
            {title}
          </p>
          <p className="tabular-nums mt-2 font-display text-2xl font-bold tracking-tight text-olive sm:text-[26px]">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1.5 text-xs text-mutedink">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border ${
              accentMap[accent] || accentMap.oxide
            }`}
          >
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
    </div>
  );
}
