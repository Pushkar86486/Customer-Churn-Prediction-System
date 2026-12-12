import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { DataSourceBadge } from "../components/common/DataSourceBadge";
import { ChurnForm } from "../components/prediction/ChurnForm";
import { DEFAULT_FORM_VALUES } from "../constants/formOptions";
import { api } from "../services/api";
import { savePredictionToHistory } from "../services/historyStorage";

export function PredictPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const initialValues = location.state?.prefill
    ? { ...DEFAULT_FORM_VALUES, ...location.state.prefill }
    : DEFAULT_FORM_VALUES;

  const [values, setValues] = useState(initialValues);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const payload = {
        ...values,
        tenure: Number(values.tenure),
        monthly_charges: Number(values.monthly_charges),
        total_charges: Number(values.total_charges),
        customer_name: values.customer_name?.trim() || null,
        customer_code: values.customer_code?.trim() || null,
        notes: values.notes?.trim() || null,
      };

      const result = await api.predictChurn(payload);
      savePredictionToHistory(result);
      navigate(`/results/${result.id}`, { state: { result } });
    } catch (err) {
      setError(
        err.message ||
          "Prediction request failed. Check that FastAPI is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-stoneborder bg-linen px-5 py-3 shadow-editorial">
        <div className="flex flex-wrap items-center gap-2.5">
          <DataSourceBadge variant="ml" />
          <span className="text-xs text-mutedink">
            Exact parity with the original 22-column <code className="text-olive">StandardScaler</code> &amp; <code className="text-olive">LogisticRegression</code> pipeline.
          </span>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-oxide/40 bg-oxide/10 px-4 py-3 text-sm font-medium text-oxide-deep">
          {error}
        </div>
      )}

      <ChurnForm
        values={values}
        onChange={setValues}
        onApplyPreset={(presetValues) =>
          setValues({ ...DEFAULT_FORM_VALUES, ...presetValues })
        }
        onReset={() => setValues(DEFAULT_FORM_VALUES)}
        onSubmit={handleSubmit}
        loading={loading}
      />
    </div>
  );
}
