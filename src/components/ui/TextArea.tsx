import { controlClassName, describedBy, FieldMessage } from "./field";

interface TextAreaProps {
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  /** Con tope definido, muestra el contador de caracteres. */
  maxLength?: number;
  placeholder?: string;
  error?: string;
  hint?: string;
}

/** Campo de texto largo. Controlado, como el resto del formulario. */
export function TextArea({
  name,
  label,
  value,
  onChange,
  rows = 4,
  maxLength,
  placeholder,
  error,
  hint,
}: TextAreaProps) {
  const fieldId = name;
  const descriptionId = describedBy(fieldId, error, hint);

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={fieldId} className="block text-sm font-semibold text-ink">
          {label}
        </label>
        {maxLength && (
          <span className="text-[11px] text-on-surface-variant tabular-nums">
            {value.length}/{maxLength}
          </span>
        )}
      </div>
      <textarea
        id={fieldId}
        name={name}
        rows={rows}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={descriptionId}
        className={controlClassName(error, "resize-y")}
      />
      <FieldMessage id={descriptionId} error={error} hint={hint} />
    </div>
  );
}
