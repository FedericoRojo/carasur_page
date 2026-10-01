import { cn } from "@/lib/cn";

/** Estilo base de los controles del formulario. El padding y el color de estado los decide cada uno. */
export const CONTROL_CLASSES =
  "w-full rounded-lg border bg-surface-container-lowest px-3 py-2.5 text-sm text-ink " +
  "transition-colors focus:ring-2 focus:outline-none";

const CONTROL_STATE_CLASSES = {
  ok: "border-outline-variant/60 focus:border-primary focus:ring-primary",
  error: "border-alert-strong focus:border-alert-strong focus:ring-alert-strong",
} as const;

export function controlClassName(error?: string, className?: string): string {
  return cn(CONTROL_CLASSES, CONTROL_STATE_CLASSES[error ? "error" : "ok"], className);
}

/** Id del texto de error o ayuda, para el `aria-describedby` del control. */
export function describedBy(fieldId: string, error?: string, hint?: string): string | undefined {
  return error || hint ? `${fieldId}-description` : undefined;
}

interface FieldMessageProps {
  id?: string;
  error?: string;
  hint?: string;
}

/** Texto bajo el control: el error pisa a la ayuda, y si no hay ninguno no se renderiza nada. */
export function FieldMessage({ id, error, hint }: FieldMessageProps) {
  if (error) {
    return (
      <p id={id} role="alert" className="text-xs text-alert-strong">
        {error}
      </p>
    );
  }

  return hint ? (
    <p id={id} className="text-xs text-on-surface-variant">
      {hint}
    </p>
  ) : null;
}

/**
 * "Teléfono / WhatsApp" → "telefono-whatsapp", para no obligar a pasar un id a mano.
 * Se descomponen primero los acentos porque la Ñ y las vocales acentuadas no son [a-z].
 */
export function slugify(label: string): string {
  return label
    .toLowerCase()
    .normalize("NFD")
    .replace(DIACRITICS, "")
    .replace(NON_ALPHANUMERIC, "-")
    .replace(LEADING_TRAILING_DASHES, "");
}

const DIACRITICS = new RegExp("[\\u0300-\\u036f]", "g");
const NON_ALPHANUMERIC = /[^a-z0-9]+/g;
const LEADING_TRAILING_DASHES = /^-+|-+$/g;
