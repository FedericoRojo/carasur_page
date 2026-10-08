import { formatArea, formatUsd, formatUsdTotal } from "./format";
import { lineTitle } from "./selectors";
import type { PricedExtra, Quote } from "./types";

/*
 * Textos que dependen de si la línea tiene precio cerrado o no.
 * Centralizados para que la barra lateral, el paso 2 y el resumen digan lo mismo.
 */

export interface TotalText {
  amount: string;
  note: string;
}

export function getSidebarTotalText(quote: Quote): TotalText {
  const title = lineTitle(quote.line);
  const pendingCount = quote.pendingUpgrades.length;

  if (quote.total !== null) {
    return {
      amount: formatUsdTotal(quote.total),
      note:
        pendingCount > 0
          ? `+ ${pendingCount} ítem(s) adicional(es) a presupuestar.`
          : "Estimación base y adicionales seleccionados.",
    };
  }

  if (quote.extrasTotal > 0) {
    return {
      amount: `A consultar + ${formatUsdTotal(quote.extrasTotal)} extras`,
      note: `El valor del módulo base ${title} se define formalmente según proyecto.`,
    };
  }

  return {
    amount: "A presupuestar",
    note: `El valor de la ${title} se cotiza formalmente según anteproyecto.`,
  };
}

export function getSummaryTotalText(quote: Quote): TotalText {
  const title = lineTitle(quote.line);
  const pendingCount = quote.pendingUpgrades.length;

  if (quote.total !== null) {
    return {
      amount: formatUsdTotal(quote.total),
      note:
        pendingCount > 0
          ? `Incluye base ${quote.line.name} (${formatArea(quote.area)}) y adicionales definidos. ${pendingCount} ítem(s) a computar en propuesta.`
          : "Cotización estimativa completa para base y componentes elegidos.",
    };
  }

  if (quote.extrasTotal > 0) {
    return {
      amount: `A consultar + ${formatUsdTotal(quote.extrasTotal)}`,
      note: `La ${title} se presupuesta a medida según diseño preliminar del terreno y distribución.`,
    };
  }

  return {
    amount: "A consultar / A presupuestar",
    note: `La ${title} no posee valor cerrado por m² y se calcula a medida para cada proyecto.`,
  };
}

/** Detalle del cálculo base: "Línea Premium (50 m² × U$D 1.500)". */
export function getBaseCalculationLabel(quote: Quote): string {
  const title = lineTitle(quote.line);
  const area = formatArea(quote.area);
  return quote.line.pricePerDimension === null
    ? `${title} (${area})`
    : `${title} (${area} × ${formatUsd(quote.line.pricePerDimension)})`;
}

export function formatBasePrice(quote: Quote, fallback: string): string {
  return quote.basePrice === null ? fallback : formatUsd(quote.basePrice);
}

/** "Deck exterior (15 m² a U$D 150/m²)", o solo el título si el extra no se cobra por m². */
export function describePricedExtra({ extra, area }: PricedExtra): string {
  return area === undefined ? extra.title : `${extra.title} (${formatArea(area)} a ${formatUsd(extra.price)}/m²)`;
}

/** "2 baños incluidos sin costo adicional", con la aclaración del toilette cuando son tres. */
export function getBathroomsText(quote: Quote): string {
  const count = quote.bathrooms === 1 ? "baño incluido" : "baños incluidos sin costo adicional";
  return `${quote.bathrooms} ${count}${quote.bathrooms === 3 ? " (el tercero es toilette)" : ""}`;
}
