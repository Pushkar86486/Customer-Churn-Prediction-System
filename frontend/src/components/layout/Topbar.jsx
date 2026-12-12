import { Link } from "react-router-dom";
import { ChevronRight, Menu, Plus } from "lucide-react";

export function Topbar({ breadcrumb, title, subtitle, apiStatus, onMenuClick }) {
  const statusConfig = {
    online: {
      label: "ML API Connected",
      pill: "border-sage/35 bg-sage/10 text-sage-deep",
      dot: "bg-sage",
    },
    offline: {
      label: "Backend Offline",
      pill: "border-oxide/35 bg-oxide/10 text-oxide-deep",
      dot: "bg-oxide",
    },
    checking: {
      label: "Checking API",
      pill: "border-stoneborder bg-parchment text-mutedink",
      dot: "bg-mutedink",
    },
  };

  const status = statusConfig[apiStatus] || statusConfig.checking;

  return (
    <header className="no-print sticky top-0 z-20 border-b border-stoneborder bg-linen/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="rounded-md border border-stoneborder bg-parchment/60 p-2 text-olive hover:bg-parchment lg:hidden"
            aria-label="Open navigation"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-mutedink">
              <span>ChurnLedger</span>
              <ChevronRight className="h-3 w-3 text-mutedink/70" />
              <span className="text-olive">{breadcrumb}</span>
            </div>
            <h1 className="truncate font-display text-lg font-bold text-olive sm:text-xl">
              {title}
            </h1>
            {subtitle && (
              <p className="hidden truncate text-xs text-mutedink sm:block">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <span
            className="hidden items-center rounded-md border border-stoneborder bg-parchment px-2.5 py-1 text-[11px] font-medium text-olive md:inline-flex"
            title="Demo portfolio uses realistic dummy data; individual predictions call the real Logistic Regression model"
          >
            Demo Portfolio + Real ML
          </span>

          <span
            className={`hidden items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium sm:inline-flex ${status.pill}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
            {status.label}
          </span>

          <Link
            to="/predict"
            className="inline-flex items-center gap-1.5 rounded-md bg-oxide px-3.5 py-2 text-xs font-semibold text-linen shadow-editorial transition-colors hover:bg-oxide-hover sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            <span>Predict Churn</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
