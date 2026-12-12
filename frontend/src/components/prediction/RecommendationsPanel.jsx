import { Lightbulb } from "lucide-react";

export function RecommendationsPanel({ recommendations }) {
  return (
    <div className="rounded-lg border border-stoneborder bg-linen p-5 shadow-editorial">
      <div className="flex items-center gap-2 border-b border-stoneborder pb-3">
        <Lightbulb className="h-4 w-4 text-gold-deep" />
        <h3 className="font-display text-base font-bold text-olive">
          Retention Recommendations
        </h3>
      </div>
      <ul className="mt-3.5 space-y-2.5">
        {recommendations.map((rec, idx) => (
          <li
            key={idx}
            className="flex items-start gap-3 rounded-md border border-stoneborder/80 bg-parchment/55 px-3.5 py-2.5 text-sm text-olive"
          >
            <span className="tabular-nums mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-olive text-[11px] font-bold text-gold">
              {idx + 1}
            </span>
            <span className="leading-relaxed">{rec}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
