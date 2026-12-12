import { Calculator, Info, RotateCcw, Sparkles } from "lucide-react";
import {
  CONTRACT_OPTIONS,
  GENDER_OPTIONS,
  INTERNET_ADDON_FIELDS,
  INTERNET_SERVICE_OPTIONS,
  PAYMENT_METHOD_OPTIONS,
  SAMPLE_PRESETS,
  YES_NO_OPTIONS,
} from "../../constants/formOptions";

function SelectField({ label, name, value, onChange, options, disabled = false, hint }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-olive">
        {label}
      </label>
      <select
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="w-full rounded-md border border-stoneborder bg-parchment/40 px-3 py-2 text-sm text-olive transition-colors focus:border-oxide focus:bg-linen focus:outline-none disabled:cursor-not-allowed disabled:bg-parchment-dark/60 disabled:text-mutedink"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      {hint && <p className="mt-1 text-[11px] text-mutedink">{hint}</p>}
    </div>
  );
}

function SectionHint({ text }) {
  return (
    <div className="flex items-start gap-2 rounded-md border border-stoneborder bg-parchment/60 px-3 py-2 text-xs text-mutedink">
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-olive" />
      <span>{text}</span>
    </div>
  );
}

export function ChurnForm({ values, onChange, onApplyPreset, onReset, onSubmit, loading }) {
  const noPhone = values.phone_service === "No";
  const noInternet = values.internet_service === "No";

  const handleFieldChange = (e) => {
    const { name, value, type } = e.target;
    let parsed = value;
    if (type === "number" || type === "range") {
      parsed = value === "" ? "" : Number(value);
    }

    const next = { ...values, [name]: parsed };

    if (name === "phone_service" && value === "No") {
      next.multiple_lines = "No";
    }
    if (name === "internet_service" && value === "No") {
      for (const addon of INTERNET_ADDON_FIELDS) {
        next[addon.key] = "No";
      }
    }

    onChange(next);
  };

  const handleEstimateTotal = () => {
    const t = Number(values.tenure) || 0;
    const m = Number(values.monthly_charges) || 0;
    onChange({
      ...values,
      total_charges: Number((t * m).toFixed(2)),
    });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Quick-Fill Presets */}
      <div className="rounded-lg border border-stoneborder bg-linen p-5 shadow-editorial">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-bold text-olive">
              Demonstration Presets
            </h2>
            <p className="text-xs text-mutedink">
              Populate realistic test cases in one click, or customize all 19 model inputs below.
            </p>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-md border border-stoneborder bg-parchment/50 px-3 py-1.5 text-xs font-medium text-olive hover:bg-parchment"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Defaults
          </button>
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {SAMPLE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onApplyPreset(preset.values)}
              className="rounded-md border border-stoneborder bg-parchment/45 p-3.5 text-left transition-colors hover:border-oxide hover:bg-parchment"
            >
              <p className="font-display text-xs font-bold text-olive">
                {preset.label}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-mutedink">
                {preset.description}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Section 1: Customer Reference Metadata */}
      <div className="rounded-lg border border-stoneborder bg-linen p-5 shadow-editorial">
        <h3 className="font-display text-sm font-bold text-olive">
          1. Account Identification{" "}
          <span className="font-sans text-xs font-normal text-mutedink">
            (Optional — stored in browser history only)
          </span>
        </h3>
        <div className="mt-3.5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-olive">
              Customer Name
            </label>
            <input
              type="text"
              name="customer_name"
              value={values.customer_name}
              onChange={handleFieldChange}
              placeholder="e.g. Aarav Mehta"
              className="w-full rounded-md border border-stoneborder bg-parchment/40 px-3 py-2 text-sm text-olive placeholder:text-mutedink/70 focus:border-oxide focus:bg-linen focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-olive">
              Customer ID / Code
            </label>
            <input
              type="text"
              name="customer_code"
              value={values.customer_code}
              onChange={handleFieldChange}
              placeholder="e.g. TEL-1042"
              className="w-full rounded-md border border-stoneborder bg-parchment/40 px-3 py-2 text-sm text-olive placeholder:text-mutedink/70 focus:border-oxide focus:bg-linen focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-olive">
              Evaluation Note
            </label>
            <input
              type="text"
              name="notes"
              value={values.notes}
              onChange={handleFieldChange}
              placeholder="Optional note for presentation"
              className="w-full rounded-md border border-stoneborder bg-parchment/40 px-3 py-2 text-sm text-olive placeholder:text-mutedink/70 focus:border-oxide focus:bg-linen focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Sections 2-4: 19 Model Inputs */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          {/* Section 2: Demographics & Tenure */}
          <div className="space-y-4 rounded-lg border border-stoneborder bg-linen p-5 shadow-editorial">
            <div className="border-b border-stoneborder pb-2.5">
              <h3 className="font-display text-sm font-bold text-olive">
                2. Customer Demographics & Tenure
              </h3>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-semibold text-olive">
                  Tenure (Months):{" "}
                  <span className="tabular-nums font-bold text-oxide">
                    {values.tenure} mo
                  </span>
                </label>
                <span className="text-[11px] text-mutedink">0 – 72+ months</span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  name="tenure"
                  min={0}
                  max={72}
                  value={Math.min(Number(values.tenure) || 0, 72)}
                  onChange={handleFieldChange}
                  className="oxide-slider h-2 flex-1 cursor-pointer"
                />
                <input
                  type="number"
                  name="tenure"
                  min={0}
                  max={120}
                  value={values.tenure}
                  onChange={handleFieldChange}
                  required
                  className="tabular-nums w-20 rounded-md border border-stoneborder bg-parchment/40 px-2.5 py-1.5 text-sm text-olive focus:border-oxide focus:bg-linen focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <SelectField
                label="Gender"
                name="gender"
                value={values.gender}
                onChange={handleFieldChange}
                options={GENDER_OPTIONS}
              />
              <SelectField
                label="Senior Citizen"
                name="senior_citizen"
                value={values.senior_citizen}
                onChange={handleFieldChange}
                options={YES_NO_OPTIONS}
              />
              <SelectField
                label="Partner"
                name="partner"
                value={values.partner}
                onChange={handleFieldChange}
                options={YES_NO_OPTIONS}
              />
              <SelectField
                label="Dependents"
                name="dependents"
                value={values.dependents}
                onChange={handleFieldChange}
                options={YES_NO_OPTIONS}
              />
            </div>

            <SectionHint text="Tenure is one of the strongest retention signals: customers under 12 months show 50%+ churn in the Telco EDA report." />
          </div>

          {/* Section 3: Contract & Billing */}
          <div className="space-y-4 rounded-lg border border-stoneborder bg-linen p-5 shadow-editorial">
            <div className="border-b border-stoneborder pb-2.5">
              <h3 className="font-display text-sm font-bold text-olive">
                3. Contract & Billing Structure
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <SelectField
                label="Contract Type"
                name="contract"
                value={values.contract}
                onChange={handleFieldChange}
                options={CONTRACT_OPTIONS}
              />
              <SelectField
                label="Paperless Billing"
                name="paperless_billing"
                value={values.paperless_billing}
                onChange={handleFieldChange}
                options={YES_NO_OPTIONS}
              />
            </div>

            <SelectField
              label="Payment Method"
              name="payment_method"
              value={values.payment_method}
              onChange={handleFieldChange}
              options={PAYMENT_METHOD_OPTIONS}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-olive">
                  Monthly Charges ($)
                </label>
                <input
                  type="number"
                  name="monthly_charges"
                  step="0.01"
                  min={0}
                  max={10000}
                  value={values.monthly_charges}
                  onChange={handleFieldChange}
                  required
                  className="tabular-nums w-full rounded-md border border-stoneborder bg-parchment/40 px-3 py-2 text-sm text-olive focus:border-oxide focus:bg-linen focus:outline-none"
                />
              </div>
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-semibold text-olive">
                    Total Charges ($)
                  </label>
                  <button
                    type="button"
                    onClick={handleEstimateTotal}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-oxide hover:text-oxide-hover"
                  >
                    <Calculator className="h-3 w-3" />
                    Estimate (T × M)
                  </button>
                </div>
                <input
                  type="number"
                  name="total_charges"
                  step="0.01"
                  min={0}
                  max={1000000}
                  value={values.total_charges}
                  onChange={handleFieldChange}
                  required
                  className="tabular-nums w-full rounded-md border border-stoneborder bg-parchment/40 px-3 py-2 text-sm text-olive focus:border-oxide focus:bg-linen focus:outline-none"
                />
              </div>
            </div>

            <SectionHint text="Monthly contracts (~43% EDA churn) and Manual payments (34–36% EDA churn) carry higher risk than long-term auto-pay plans." />
          </div>
        </div>

        {/* Section 4: Telecom & Internet Services */}
        <div className="flex flex-col justify-between space-y-4 rounded-lg border border-stoneborder bg-linen p-5 shadow-editorial">
          <div className="space-y-4">
            <div className="border-b border-stoneborder pb-2.5">
              <h3 className="font-display text-sm font-bold text-olive">
                4. Phone, Internet & Add-on Services
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <SelectField
                label="Phone Service"
                name="phone_service"
                value={values.phone_service}
                onChange={handleFieldChange}
                options={YES_NO_OPTIONS}
              />
              <SelectField
                label="Multiple Lines"
                name="multiple_lines"
                value={values.multiple_lines}
                onChange={handleFieldChange}
                options={YES_NO_OPTIONS}
                disabled={noPhone}
                hint={noPhone ? 'Locked to "No" (no phone service)' : undefined}
              />
            </div>

            <SelectField
              label="Internet Service"
              name="internet_service"
              value={values.internet_service}
              onChange={handleFieldChange}
              options={INTERNET_SERVICE_OPTIONS}
              hint={
                noInternet
                  ? 'All internet add-ons below are locked to "No"'
                  : 'Dataset options: "DSL", "Fiber optic", or "No"'
              }
            />

            <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
              {INTERNET_ADDON_FIELDS.map((field) => (
                <SelectField
                  key={field.key}
                  label={field.label}
                  name={field.key}
                  value={values[field.key]}
                  onChange={handleFieldChange}
                  options={YES_NO_OPTIONS}
                  disabled={noInternet}
                />
              ))}
            </div>
          </div>

          <SectionHint text="Add-on protections like Online Security and Tech Support improve account stickiness; Fiber optic accounts show elevated churn." />
        </div>
      </div>

      {/* Prominent Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-olive/20 bg-olive px-5 py-4 text-linen shadow-editorial">
        <div className="text-xs text-[#C5C2B6]">
          <p className="font-semibold text-linen">
            Real-Time Logistic Regression Scoring
          </p>
          <p className="mt-0.5">
            Calls <code className="text-gold">POST /api/v1/predict</code> with exact 22-column preprocessing and saves to browser <code className="text-gold">localStorage</code>.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-md bg-oxide px-6 py-3 font-display text-sm font-bold text-linen shadow-sm transition-colors hover:bg-oxide-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Sparkles className="h-4 w-4" />
          <span>{loading ? "Scoring Customer..." : "Predict Customer Churn"}</span>
        </button>
      </div>
    </form>
  );
}
