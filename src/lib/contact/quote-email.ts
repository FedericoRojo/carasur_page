import { formatArea, formatUsd } from "@/lib/cotizador/format";
import {
  describePricedExtra,
  formatBasePrice,
  getBaseCalculationLabel,
  getBathroomsText,
  getSummaryTotalText,
} from "@/lib/cotizador/quote-texts";
import { lineTitle } from "@/lib/cotizador/selectors";
import type { Quote } from "@/lib/cotizador/types";
import { renderContactEmailHtml, standardEquipment } from "./quote-email-html";
import type { ContactFormData, LandInfo } from "./types";

export interface ContactEmailContent {
  subject: string;
  /** Versión para clientes de correo que no muestran HTML. */
  text: string;
  html: string;
}

/**
 * Arma el email de la consulta: datos del cliente arriba, luego la cotización con las mismas
 * secciones que el resumen del paso 5 y al final los comentarios. Va en HTML (con el aspecto del
 * resumen) y en texto plano, con todo el detalle para que el equipo comercial sepa qué se cotizó.
 */
export function buildContactEmail(contact: ContactFormData, land: LandInfo, quote: Quote): ContactEmailContent {
  return {
    subject: `Consulta de ${contact.fullName} — ${lineTitle(quote.line)} de ${formatArea(quote.area)}`,
    text: [...contactLines(contact, land), "", ...quoteLines(quote), ...commentsLines(contact.comments)].join("\n"),
    html: renderContactEmailHtml(contact, land, quote),
  };
}

function contactLines(contact: ContactFormData, land: LandInfo): string[] {
  return [
    "NUEVA CONSULTA DESDE EL COTIZADOR DE LA WEB",
    "",
    `Nombre y apellido: ${contact.fullName}`,
    `Teléfono / WhatsApp: ${contact.phone}`,
    `Email: ${contact.email}`,
    `Terreno: ${land.hasLand ? `Sí${land.locality ? ` — ${land.locality}` : ""}` : "Todavía no"}`,
  ];
}

/** La misma cotización que muestra el resumen, en el mismo orden y con los mismos textos. */
function quoteLines(quote: Quote): string[] {
  const pricedExtras = quote.pricedExtras.map((item) => `${describePricedExtra(item)} — ${formatUsd(item.subtotal)}`);
  const pendingUpgrades = quote.pendingUpgrades.map(({ option }) => option.title);
  const total = getSummaryTotalText(quote);

  return [
    "",
    `PROYECTO MODULAR CARA SUR: ${lineTitle(quote.line)} — ${formatArea(quote.area)} cubiertos`,
    "",
    `1. Modelo base: ${getBaseCalculationLabel(quote)} = ${formatBasePrice(quote, "A presupuestar")}`,
    `2. Adicionales con precio cotizado:\n${bullets(pricedExtras)}`,
    `3. Equipamiento de serie incluido:\n${bullets(standardEquipment(quote))}`,
    `4. Baños: ${getBathroomsText(quote)}`,
    `5. Ítems a presupuestar:\n${bullets(pendingUpgrades)}`,
    "",
    `TOTAL ESTIMADO: ${total.amount}. ${total.note}`,
  ];
}

function commentsLines(comments: string): string[] {
  return comments ? ["", "COMENTARIOS DEL CLIENTE", comments] : [];
}

/** Las listas van en líneas separadas con un guion: se lee mejor que una línea larga. */
function bullets(values: string[]): string {
  return values.length === 0 ? "  (ninguno)" : values.map((value) => `  - ${value}`).join("\n");
}
