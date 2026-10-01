import { whatsappLink } from "@/config/site";
import { formatArea } from "./format";
import { lineTitle } from "./selectors";
import type { Quote } from "./types";

export function buildWhatsAppMessage(quote: Quote): string {
  const upgrades = quote.pendingUpgrades.map(({ option }) => option.title);
  const extras = quote.pricedExtras.map(({ extra, area }) =>
    area === undefined ? extra.title : `${extra.title} (${formatArea(area)})`,
  );

  const lines = [
    "¡Hola Cara Sur Modular! Estuve configurando mi vivienda en la web:",
    `- *Línea:* ${lineTitle(quote.line)}`,
    `- *Superficie:* ${formatArea(quote.area)}`,
    upgrades.length > 0 && `- *Personalizaciones a presupuestar:* ${upgrades.join(", ")}`,
    extras.length > 0 && `- *Extras:* ${extras.join(", ")}`,
    "",
    "Me gustaría recibir una propuesta formal y conversar con un asesor de arquitectura.",
  ];

  return lines.filter((line) => line !== false).join("\n");
}

export function buildWhatsAppUrl(quote: Quote): string {
  return whatsappLink(buildWhatsAppMessage(quote));
}
