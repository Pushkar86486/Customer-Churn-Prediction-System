const STORAGE_KEY = "churn_prediction_history_v1";
const MAX_HISTORY_ITEMS = 100;

export function getPredictionHistory() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  } catch {
    return [];
  }
}

export function getPredictionById(id) {
  if (!id) return null;
  const items = getPredictionHistory();
  return items.find((item) => item.id === id) || null;
}

export function getLatestPrediction() {
  const items = getPredictionHistory();
  return items.length > 0 ? items[0] : null;
}

export function savePredictionToHistory(result) {
  if (!result || !result.id) return [];
  const existing = getPredictionHistory().filter((item) => item.id !== result.id);
  const updated = [result, ...existing].slice(0, MAX_HISTORY_ITEMS);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function deletePredictionFromHistory(id) {
  const updated = getPredictionHistory().filter((item) => item.id !== id);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function clearPredictionHistory() {
  window.localStorage.removeItem(STORAGE_KEY);
  return [];
}

export function computeSessionStats(items = getPredictionHistory()) {
  const total = items.length;
  if (total === 0) {
    return {
      total: 0,
      churnCount: 0,
      stayCount: 0,
      churnRatePct: 0,
      avgProbabilityPct: 0,
      highRiskCount: 0,
      mediumRiskCount: 0,
      lowRiskCount: 0,
      byContract: [],
      byRiskLevel: [
        { label: "Low", count: 0 },
        { label: "Medium", count: 0 },
        { label: "High", count: 0 },
      ],
    };
  }

  const churnCount = items.filter((i) => i.predicted_churn).length;
  const avgProb =
    items.reduce((acc, item) => acc + Number(item.churn_probability_pct || 0), 0) /
    total;

  const contractMap = new Map();
  for (const item of items) {
    const key = item.input_data?.contract || "Unknown";
    if (!contractMap.has(key)) {
      contractMap.set(key, { label: key, total: 0, churn_count: 0, prob_sum: 0 });
    }
    const bucket = contractMap.get(key);
    bucket.total += 1;
    if (item.predicted_churn) bucket.churn_count += 1;
    bucket.prob_sum += Number(item.churn_probability_pct || 0);
  }

  const byContract = Array.from(contractMap.values()).map((b) => ({
    label: b.label,
    total: b.total,
    churn_count: b.churn_count,
    churn_rate_pct: Number(((b.churn_count / b.total) * 100).toFixed(2)),
    avg_probability_pct: Number((b.prob_sum / b.total).toFixed(2)),
  }));

  const highRiskCount = items.filter((i) => i.risk_level === "High").length;
  const mediumRiskCount = items.filter((i) => i.risk_level === "Medium").length;
  const lowRiskCount = items.filter((i) => i.risk_level === "Low").length;

  return {
    total,
    churnCount,
    stayCount: total - churnCount,
    churnRatePct: Number(((churnCount / total) * 100).toFixed(2)),
    avgProbabilityPct: Number(avgProb.toFixed(2)),
    highRiskCount,
    mediumRiskCount,
    lowRiskCount,
    byContract,
    byRiskLevel: [
      { label: "Low", count: lowRiskCount },
      { label: "Medium", count: mediumRiskCount },
      { label: "High", count: highRiskCount },
    ],
  };
}

export function exportHistoryToCsv(items) {
  if (!items || items.length === 0) return;

  const headers = [
    "ID",
    "Timestamp (UTC)",
    "Customer Name",
    "Customer Code",
    "Contract",
    "Internet Service",
    "Payment Method",
    "Tenure (Months)",
    "Monthly Charges",
    "Total Charges",
    "Churn Probability (%)",
    "Predicted Churn",
    "Confidence (%)",
    "Risk Level",
  ];

  const escapeCell = (val) => {
    const str = String(val ?? "");
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = items.map((item) => [
    item.id,
    item.created_at,
    item.customer_name || "Unnamed",
    item.customer_code || "-",
    item.input_data?.contract || "",
    item.input_data?.internet_service || "",
    item.input_data?.payment_method || "",
    item.input_data?.tenure ?? "",
    item.input_data?.monthly_charges ?? "",
    item.input_data?.total_charges ?? "",
    item.churn_probability_pct,
    item.prediction_label,
    item.confidence_pct,
    item.risk_level,
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCell).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `churn-prediction-history-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
