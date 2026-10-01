import type { InputHTMLAttributes } from "react";

import { controlClassName, describedBy, FieldMessage, slugify } from "./field";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  /** Mensaje de error; cuando está presente el control pasa a estado de error. */
  error?: string;
  /** Ayuda neutral, se oculta si hay error. */
  hint?: string;
}

/** Campo de texto con label arriba y mensaje de error o ayuda abajo. El id sale del label. */
export function TextField({ label, error, hint, id, className, ...props }: TextFieldProps) {
  const fieldId = id ?? slugify(label);
  const descriptionId = describedBy(fieldId, error, hint);

  return (
    <div className="space-y-1.5">
      <label htmlFor={fieldId} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      <input
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={descriptionId}
        className={controlClassName(error, className)}
        {...props}
      />
      <FieldMessage id={descriptionId} error={error} hint={hint} />
    </div>
  );
}
