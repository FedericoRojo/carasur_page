import type { ContactFormData, LandInfo } from "./types";
import { COMMENTS_MAX_LENGTH } from "./types";

export type ContactField = keyof ContactFormData;
export type ContactErrors = Partial<Record<ContactField, string>>;

/**
 * Acepta `@` y un punto, pero nada de espacios: justamente por eso también
 * bloquea los saltos de línea que servirían para inyectar cabeceras en el `Reply-To`.
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Convierte el cuerpo crudo de la petición en `ContactFormData`, recortando cada texto.
 * Si no es un objeto devuelve `null`; lo que no sea cadena se descarta.
 */
export function parseContactFormData(payload: unknown): ContactFormData | null {
  if (typeof payload !== "object" || payload === null) return null;
  const raw = payload as Record<string, unknown>;

  return {
    fullName: text(raw.fullName, 120),
    phone: text(raw.phone, 40),
    email: text(raw.email, 120),
    comments: text(raw.comments, COMMENTS_MAX_LENGTH),
  };
}

/**
 * Errores por campo, en español y con la forma de frase que se muestra debajo del input.
 * El endpoint devuelve exactamente este contrato para que el formulario muestre
 * el mismo texto sin tener que traducir nada.
 */
export function validateContactForm(contact: ContactFormData): ContactErrors {
  const errors: ContactErrors = {};

  if (!contact.fullName) errors.fullName = "Ingresá tu nombre y apellido.";
  if (!contact.phone) errors.phone = "Ingresá un teléfono o WhatsApp para poder contactarte.";
  if (!contact.email) errors.email = "Ingresá tu email.";
  else if (!EMAIL_PATTERN.test(contact.email)) errors.email = "Revisá el formato del email.";

  return errors;
}

/**
 * El formulario manda `hasLand: "si" | "no"` y `locality` al mismo nivel que `contact`.
 * Cualquier otro valor cuenta como "no tiene terreno"; la localidad solo se guarda si lo tiene.
 */
export function parseLandInfo(payload: Record<string, unknown>): LandInfo {
  const hasLand = payload.hasLand === "si";
  return { hasLand, locality: hasLand ? text(payload.locality, 120) : "" };
}

function text(value: unknown, maxLength: number): string {
  return (typeof value === "string" ? value : "").trim().slice(0, maxLength);
}
