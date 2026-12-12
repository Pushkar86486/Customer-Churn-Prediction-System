import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { api } from "../../services/api";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

const PAGE_META = [
  {
    match: (path) => path === "/",
    breadcrumb: "Dashboard",
    title: "Executive Churn Overview",
    subtitle: "Demonstration portfolio scored by Logistic Regression & live session pulse",
  },
  {
    match: (path) => path.startsWith("/predict"),
    breadcrumb: "Predict Churn",
    title: "Customer Risk Assessment",
    subtitle: "Evaluate a customer profile through the 22-feature Logistic Regression pipeline",
  },
  {
    match: (path) => path.startsWith("/results"),
    breadcrumb: "Prediction Results",
    title: "Churn Inference Report",
    subtitle: "Separated probability, 50% binary classification, confidence, and log-odds drivers",
  },
  {
    match: (path) => path.startsWith("/history"),
    breadcrumb: "Prediction History",
    title: "Session Prediction Ledger",
    subtitle: "Browser-persisted customer evaluations with inspection, filtering, and CSV export",
  },
  {
    match: (path) => path.startsWith("/analytics"),
    breadcrumb: "Analytics & Reports",
    title: "Research & Segment Analytics",
    subtitle: "Original 7,043-customer EDA benchmarks alongside portfolio & session metrics",
  },
];

export function AppShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [apiStatus, setApiStatus] = useState("checking");
  const { pathname } = useLocation();

  const meta =
    PAGE_META.find((item) => item.match(pathname)) || PAGE_META[0];

  useEffect(() => {
    let active = true;
    api
      .checkHealth()
      .then((res) => {
        if (!active) return;
        setApiStatus(res?.model_loaded ? "online" : "offline");
      })
      .catch(() => {
        if (active) setApiStatus("offline");
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  return (
    <div className="flex min-h-screen bg-parchment text-olive">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          breadcrumb={meta.breadcrumb}
          title={meta.title}
          subtitle={meta.subtitle}
          apiStatus={apiStatus}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
