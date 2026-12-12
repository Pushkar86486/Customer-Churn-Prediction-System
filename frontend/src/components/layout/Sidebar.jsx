import { NavLink } from "react-router-dom";
import {
  BarChart3,
  Compass,
  FileCheck2,
  History,
  LayoutDashboard,
  SlidersHorizontal,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/predict", label: "Predict Churn", icon: SlidersHorizontal },
  { to: "/results", label: "Prediction Results", icon: FileCheck2 },
  { to: "/history", label: "Prediction History", icon: History },
  { to: "/analytics", label: "Analytics & Reports", icon: BarChart3 },
];

export function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#252824]/50 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-olive-border bg-olive text-[#F1EBDD] transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Identity */}
        <div className="flex h-16 items-center justify-between border-b border-olive-border px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-oxide text-linen">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-sm font-bold tracking-tight text-linen">
                ChurnLedger
              </p>
              <p className="text-[11px] tracking-wide text-[#A6A79E]">
                Customer Intelligence
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[#A6A79E] hover:bg-olive-soft hover:text-linen lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Section */}
        <div className="px-4 pt-5 pb-2">
          <p className="px-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8D8E85]">
            Workspace
          </p>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-olive-soft text-linen"
                    : "text-[#C5C2B6] hover:bg-[#2C302B] hover:text-linen"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute inset-y-1.5 left-0 w-1 rounded-r bg-oxide" />
                  )}
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive
                        ? "text-gold"
                        : "text-[#8D8E85] group-hover:text-[#D9D4C5]"
                    }`}
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Active ML Model Brief */}
        <div className="border-t border-olive-border p-4">
          <div className="rounded-md border border-olive-border bg-olive-deep p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8D8E85]">
                Model Engine
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-gold">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                Verified
              </span>
            </div>
            <p className="mt-2 font-display text-sm font-semibold text-linen">
              Logistic Regression
            </p>
            <div className="mt-2.5 space-y-1 border-t border-olive-border pt-2.5 text-[11px] text-[#B7B4A8]">
              <div className="flex justify-between">
                <span>Test Accuracy</span>
                <span className="tabular-nums font-semibold text-gold">79.42%</span>
              </div>
              <div className="flex justify-between">
                <span>Feature Space</span>
                <span className="tabular-nums text-linen">22 encoded</span>
              </div>
              <div className="flex justify-between">
                <span>Training Corpus</span>
                <span className="tabular-nums text-linen">7,043 rows</span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
