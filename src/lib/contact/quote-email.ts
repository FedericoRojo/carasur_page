import { formatArea, formatUsd } from "@/lib/cotizador/format";
import { formatBasePrice, getBaseCalculationLabel, getSummaryTotalText } from "@/lib/cotizador/quote-texts";
import { lineTitle } from "@/lib/cotizador/selectors";
import type { Quote } from "@/lib/cotizador/types";
import type { ContactFormData } from "./types";

export interface ContactEmailContent {
  subject: string;
  text: string;
}

/**
 * Arma el email de la consulta: datos del cliente arriba, luego la cotización tal como la
 * ve la pantalla y al final los comentarios. Va en texto plano y con todo el detalle de
 * la configuración para que el equipo comercial sepa qué cotizó sin volver a preguntarlo.
 */
export function buildContactEmail(contact: ContactFormData, quote: Quote): ContactEmailContent {
  return {
    subject: `Consulta de ${contact.fullName} — ${lineTitle(quote.line)} de ${formatArea(quote.area)}`,
    text: [...contactLines(contact), "", ...quoteLines(quote), ...commentsLines(contact.comments)].join("\n"),
  };
}

function contactLines(contact: ContactFormData): string[] {
  return [
    "NUEVA CONSULTA DESDE EL COTIZADOR DE LA WEB",
    "",
    `Nombre y apellido: ${contact.fullName}`,
    `Teléfono / WhatsApp: ${contact.phone}`,
    `Email: ${contact.email}`,
  ];
}

/** La misma cotización que muestra el resumen, en el mismo orden y con los mismos textos. */
function quoteLines(quote: Quote): string[] {
  const standardEquipment = [
    ...quote.includedFeatures.map(({ option }) => option.title),
    ...quote.includedExtras.map((extra) => extra.title),
  ];
  const pricedExtras = quote.pricedExtras.map(({ extra, area, subtotal }) =>
    area === undefined ? extra.title : `${extra.title} (${formatArea(area)}) — ${formatUsd(subtotal)}`,
  );
  const pendingUpgrades = quote.pendingUpgrades.map(({ option }) => option.title);
  const total = getSummaryTotalText(quote);

  return [
    "",
    "COTIZACIÓN",
    `Línea: ${lineTitle(quote.line)}`,
    `Superficie: ${formatArea(quote.area)}`,
    `Baños: ${quote.bathrooms}${quote.bathrooms === 3 ? " (el tercero es toilette)" : ""}`,
    `Cálculo base: ${getBaseCalculationLabel(quote)} = ${formatBasePrice(quote, "A presupuestar")}`,
    `Equipamiento de serie incluido:\n${bullets(standardEquipment)}`,
    `Extras con precio:\n${bullets(pricedExtras)}`,
    `Personalizaciones a presupuestar:\n${bullets(pendingUpgrades)}`,
    `Total estimado: ${total.amount}. ${total.note}`,
  ];
}

function commentsLines(comments: string): string[] {
  return comments ? ["", "COMENTARIOS DEL CLIENTE", comments] : [];
}

/** Las listas van en líneas separadas con un guion: se lee mejor que una línea larga. */
function bullets(values: string[]): string {
  return values.length === 0 ? "  (ninguno)" : values.map((value) => `  - ${value}`).join("\n");
}
