import { formatArea, formatUsd } from "@/lib/cotizador/format";
import {
  describePricedExtra,
  formatBasePrice,
  getBathroomsText,
  getSummaryTotalText,
} from "@/lib/cotizador/quote-texts";
import { lineTitle } from "@/lib/cotizador/selectors";
import type { Quote } from "@/lib/cotizador/types";
import type { ContactFormData, LandInfo } from "./types";

/*
 * Versión HTML del email de consulta: replica el resumen del paso 5 del cotizador (mismas
 * secciones, mismo orden, mismos textos de `quote-texts`) con los datos del cliente arriba.
 *
 * Los clientes de correo ignoran CSS externo y casi todo el layout moderno: por eso va con
 * tablas, estilos en línea y fuentes de sistema. Los colores son los del tema del sitio.
 */

const COLORS = {
  page: "#efebe5",
  card: "#ffffff",
  soft: "#f7f4f0",
  ink: "#1f1b17",
  muted: "#5c554e",
  faint: "#8c847b",
  border: "#d4ccc2",
  primary: "#f0873a",
  primaryStrong: "#b85a1a",
  secondary: "#8c6a43",
  secondarySoft: "#f1e2cc",
} as const;

const FONT = "Arial, Helvetica, sans-serif";

export function renderContactEmailHtml(contact: ContactFormData, land: LandInfo, quote: Quote): string {
  const title = lineTitle(quote.line);

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(`Consulta de ${contact.fullName}`)}</title>
</head>
<body style="margin:0;padding:0;background:${COLORS.page};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.page};">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;font-family:${FONT};color:${COLORS.ink};">
  ${header()}
  ${card(clientBlock(contact, land))}
  ${spacer(16)}
  ${card(quoteBlock(quote, title))}
  ${contact.comments ? spacer(16) + card(commentsBlock(contact.comments)) : ""}
  ${footer()}
</table>
</td></tr>
</table>
</body>
</html>`;
}

function header(): string {
  return `<tr><td style="padding:0 4px 16px;">
    <div style="font-size:22px;font-weight:bold;color:${COLORS.ink};">Cara Sur <span style="color:${COLORS.primary};">/</span></div>
    <div style="font-size:12px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:${COLORS.primaryStrong};margin-top:4px;">Nueva consulta desde el cotizador</div>
  </td></tr>`;
}

function footer(): string {
  return `<tr><td style="padding:16px 4px 0;font-size:11px;color:${COLORS.faint};line-height:1.5;">
    Respondé este email para escribirle directo al cliente. La cotización se recalculó en el servidor con el catálogo vigente al momento del envío.
  </td></tr>`;
}

function card(content: string): string {
  return `<tr><td style="background:${COLORS.card};border:1px solid ${COLORS.border};border-radius:12px;padding:24px;">${content}</td></tr>`;
}

function spacer(height: number): string {
  return `<tr><td style="height:${height}px;line-height:${height}px;font-size:0;">&nbsp;</td></tr>`;
}

function eyebrow(text: string): string {
  return `<div style="font-size:11px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:${COLORS.muted};">${escapeHtml(text)}</div>`;
}

function clientBlock(contact: ContactFormData, land: LandInfo): string {
  const whatsapp = whatsappUrl(contact.phone);
  const phone = `<a href="tel:${escapeHtml(contact.phone.replace(/[^\d+]/g, ""))}" style="color:${COLORS.ink};">${escapeHtml(contact.phone)}</a>${
    whatsapp ? ` &nbsp;·&nbsp; <a href="${whatsapp}" style="color:${COLORS.primaryStrong};font-weight:bold;white-space:nowrap;">Abrir WhatsApp</a>` : ""
  }`;
  const landText = land.hasLand ? `Sí${land.locality ? ` — ${escapeHtml(land.locality)}` : ""}` : "Todavía no";

  return `${eyebrow("Datos del cliente")}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px;font-size:14px;">
      ${detailRow("Nombre", escapeHtml(contact.fullName))}
      ${detailRow("Teléfono", phone)}
      ${detailRow("Email", `<a href="mailto:${escapeHtml(contact.email)}" style="color:${COLORS.ink};">${escapeHtml(contact.email)}</a>`)}
      ${detailRow("Terreno", landText, true)}
    </table>`;
}

/** Fila "etiqueta | valor" de los datos del cliente. `value` ya viene escapado. */
function detailRow(label: string, value: string, last = false): string {
  const border = last ? "" : `border-bottom:1px solid ${COLORS.soft};`;
  return `<tr>
    <td style="padding:8px 0;${border}color:${COLORS.muted};width:110px;vertical-align:top;">${escapeHtml(label)}</td>
    <td style="padding:8px 0;${border}font-weight:bold;">${value}</td>
  </tr>`;
}

function quoteBlock(quote: Quote, title: string): string {
  const total = getSummaryTotalText(quote);

  return `${eyebrow("Proyecto Modular Cara Sur")}
    <div style="font-size:22px;font-weight:bold;margin-top:4px;padding-bottom:16px;border-bottom:1px solid ${COLORS.border};">
      ${escapeHtml(`${title} — ${formatArea(quote.area)} cubiertos`)}
    </div>
    ${section(1, "Modelo Base", priceRows([[`${title} (${formatArea(quote.area)})`, formatBasePrice(quote, "A presupuestar / A consultar")]]))}
    ${section(
      2,
      "Adicionales con precio cotizado",
      quote.pricedExtras.length === 0
        ? emptyNote("No se agregaron extras adicionales.")
        : priceRows(quote.pricedExtras.map((item) => [describePricedExtra(item), formatUsd(item.subtotal)])),
    )}
    ${section(3, "Equipamiento de serie incluido", checklist(standardEquipment(quote)))}
    ${section(4, "Baños", `<div style="font-size:14px;">${escapeHtml(getBathroomsText(quote))}</div>`)}
    ${pendingBox(quote)}
    <div style="border-top:2px solid ${COLORS.primary};margin-top:24px;"></div>
    <div style="text-align:center;padding-top:20px;">
      ${eyebrow("Total Estimado en Dólares (USD)")}
      <div style="font-size:32px;font-weight:bold;margin:6px 0;">${escapeHtml(total.amount)}</div>
      <div style="font-size:12px;color:${COLORS.muted};line-height:1.5;">${escapeHtml(total.note)}</div>
    </div>`;
}

function section(number: number, title: string, content: string): string {
  return `<div style="margin-top:20px;">
    <div style="font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:${COLORS.muted};margin-bottom:8px;">${number}. ${escapeHtml(title)}</div>
    ${content}
  </div>`;
}

/** Filas "concepto ↔ importe", como `PriceRow` en el resumen. */
function priceRows(rows: Array<[string, string]>): string {
  const body = rows
    .map(
      ([label, value]) => `<tr>
      <td style="padding:8px 0;border-bottom:1px solid ${COLORS.soft};font-size:14px;">${escapeHtml(label)}</td>
      <td style="padding:8px 0 8px 16px;border-bottom:1px solid ${COLORS.soft};font-size:14px;font-weight:bold;text-align:right;white-space:nowrap;">${escapeHtml(value)}</td>
    </tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${body}</table>`;
}

function checklist(items: string[]): string {
  if (items.length === 0) return emptyNote("Sin equipamiento de serie para esta línea.");
  const body = items
    .map(
      (item) => `<tr>
      <td style="padding:3px 8px 3px 0;color:${COLORS.primaryStrong};font-weight:bold;vertical-align:top;width:14px;">&#10003;</td>
      <td style="padding:3px 0;font-size:13px;color:${COLORS.muted};">${escapeHtml(item)}</td>
    </tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.soft};border-radius:8px;padding:10px 14px;">${body}</table>`;
}

/** La caja "Ítems a presupuestar" del resumen: mejoras elegidas que todavía no tienen precio. */
function pendingBox(quote: Quote): string {
  const items =
    quote.pendingUpgrades.length === 0
      ? emptyNote("Ningún componente pendiente de presupuestación especial.")
      : quote.pendingUpgrades
          .map(
            ({ option }) =>
              `<div style="background:${COLORS.card};border:1px solid ${COLORS.border};border-radius:8px;padding:10px 12px;margin-top:8px;font-size:13px;font-weight:bold;">
                <span style="color:${COLORS.secondary};">&#9679;</span>&nbsp; ${escapeHtml(option.title)}
              </div>`,
          )
          .join("");

  return `<div style="margin-top:20px;background:${COLORS.soft};border:1px solid ${COLORS.border};border-radius:12px;padding:16px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td style="font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;"><span style="color:${COLORS.secondary};">&#9679;</span> 5. Ítems a Presupuestar</td>
      <td style="text-align:right;"><span style="display:inline-block;font-size:11px;font-weight:bold;color:${COLORS.secondary};background:${COLORS.secondarySoft};padding:3px 8px;border-radius:4px;">Sin impacto numérico inmediato</span></td>
    </tr></table>
    ${items}
  </div>`;
}

function commentsBlock(comments: string): string {
  return `${eyebrow("Comentarios del cliente")}
    <div style="font-size:14px;line-height:1.6;margin-top:10px;">${escapeHtml(comments).replace(/\r?\n/g, "<br>")}</div>`;
}

function emptyNote(text: string): string {
  return `<div style="font-size:12px;font-style:italic;color:${COLORS.faint};">${escapeHtml(text)}</div>`;
}

/** Lo mismo que lista el resumen como "equipamiento de serie": características y extras incluidos. */
export function standardEquipment(quote: Quote): string[] {
  return [...quote.includedFeatures.map(({ option }) => option.title), ...quote.includedExtras.map((extra) => extra.title)];
}

/** Link `wa.me` con los dígitos del teléfono, o `null` si no parece un número completo. */
function whatsappUrl(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 8 ? `https://wa.me/${digits}` : null;
}

/** Todo texto que viene del cliente o del catálogo pasa por acá antes de entrar al HTML. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
