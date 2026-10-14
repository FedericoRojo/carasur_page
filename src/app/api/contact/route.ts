import { siteConfig } from "@/config/site";
import { TURNSTILE_ACTIONS } from "@/config/turnstile";
import { getCotizadorCatalog } from "@/data/catalog";
import { getMailTransport, sendContactEmail } from "@/lib/contact/mail";
import { buildContactEmail } from "@/lib/contact/quote-email";
import { parseContactFormData, parseLandInfo, validateContactForm } from "@/lib/contact/validate";
import { parseCotizadorState } from "@/lib/cotizador/parse-state";
import { calculateQuote } from "@/lib/cotizador/pricing";
import { findLine } from "@/lib/cotizador/selectors";
import { verifyTurnstileToken } from "@/lib/turnstile";

/** Alternativa que se ofrece cuando la consulta no se puede enviar. */
const WRITE_TO_US = `Escribinos a ${siteConfig.contact.email}.`;

/**
 * Consulta de la página `/consulta`. El cliente manda sus datos de contacto y el estado
 * del cotizador que dejó guardado al salir del paso 5; el precio se vuelve a calcular acá
 * con el catálogo, así el email nunca depende de importes que puedan venir manipulados.
 */
export async function POST(request: Request): Promise<Response> {
  const payload = await readJson(request);
  if (!isRecord(payload)) return badRequest("No pudimos leer el formulario.");

  const contact = parseContactFormData(payload.contact);
  if (!contact) return badRequest("No pudimos leer el formulario.");

  const errors = validateContactForm(contact);
  if (Object.keys(errors).length > 0) {
    return Response.json({ message: "Revisá los campos marcados.", errors }, { status: 422 });
  }

  // Antes de leer D1 o tocar Resend: un bot sin token de Turnstile no consume el cupo de envíos.
  const turnstile = await verifyTurnstileToken(payload.turnstileToken, request, TURNSTILE_ACTIONS.contact);
  if (turnstile === "invalid") {
    return Response.json(
      { message: "No pudimos verificar que no seas un robot. Intentá de nuevo.", errors: {} },
      { status: 403 },
    );
  }
  if (turnstile === "unavailable") {
    return Response.json(
      { message: `No pudimos procesar la consulta en este momento. ${WRITE_TO_US}`, errors: {} },
      { status: 503 },
    );
  }

  const state = parseCotizadorState(payload.state);
  if (!state) return badRequest("No pudimos identificar la configuración cotizada.");

  let catalog;
  try {
    catalog = await getCotizadorCatalog();
  } catch (error) {
    console.error("[contacto] No se pudo leer el catálogo de D1.", error);
    return Response.json({ message: `No pudimos procesar la consulta en este momento. ${WRITE_TO_US}` }, { status: 503 });
  }
  try {
    findLine(catalog, state.lineId);
  } catch {
    return badRequest("La línea cotizada no existe.");
  }

  const transport = getMailTransport();
  if (!transport) {
    console.error("[contacto] Falta RESEND_API_KEY o MAIL_FROM: no se puede enviar la consulta.");
    return Response.json(
      { message: `El envío de consultas no está disponible en este momento. ${WRITE_TO_US}` },
      { status: 503 },
    );
  }

  const quote = calculateQuote(catalog, state);
  const email = buildContactEmail(contact, parseLandInfo(payload), quote);
  const result = await sendContactEmail(transport, email, contact.email);

  if (!result.ok) {
    // El detalle del proveedor queda en el log del servidor: el cliente no puede hacer nada con él.
    return Response.json(
      { message: "No pudimos enviar tu consulta. Intentá de nuevo en unos minutos." },
      { status: 502 },
    );
  }

  return Response.json({ ok: true });
}

async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function badRequest(message: string): Response {
  return Response.json({ message, errors: {} }, { status: 400 });
}
