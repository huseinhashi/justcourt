import { useMemo } from "react";
import { Label } from "@/components/ui/label";
import { fieldClass } from "@/components/PageChrome";
import { FormError } from "@/components/ErrorComponents";

function normalizeOptions(options) {
  return (options || []).map((option) =>
    typeof option === "string"
      ? { value: option, label: option }
      : { value: option.value, label: option.label ?? option.value }
  );
}

/** Select from shared enums only — no free-text “Other” option. */
export function EnumField({
  id,
  label,
  options,
  value = "",
  onChange,
  required = false,
  placeholder = "Select...",
  error,
  disabled = false,
}) {
  const opts = useMemo(() => normalizeOptions(options), [options]);
  const isKnown = opts.some((o) => o.value === value);
  const selectValue = isKnown ? value : "";

  return (
    <div className="space-y-2">
      {label && <Label htmlFor={id}>{label}</Label>}
      <select
        id={id}
        className={fieldClass}
        value={selectValue}
        disabled={disabled}
        required={required}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">{placeholder}</option>
        {opts.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <FormError error={error} />
    </div>
  );
}
