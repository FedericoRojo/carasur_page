import {
  findLine,
  getIncludedExtras,
  getIncludedFeatures,
  isExtraIncluded,
} from "./selectors";
import type { Catalog, CotizadorState, Extra, PendingUpgrade, PricedExtra, Quote } from "./types";

export function getExtraSubtotal(extra: Extra, area: number): number {
  return extra.priceType === "per_m2" ? extra.price * area : extra.price;
}

/** Única fuente de verdad de la cotización: todo lo que muestra un precio lee de acá. */
export function calculateQuote(catalog: Catalog, state: CotizadorState): Quote {
  const line = findLine(catalog, state.lineId);
  const basePrice = line.pricePerDimension === null ? null : line.pricePerDimension * state.area;

  const pricedExtras: PricedExtra[] = catalog.extras
    .filter((extra) => state.extras[extra.id]?.selected && !isExtraIncluded(catalog, line.id, extra.id))
    .map((extra) => {
      const area = extra.priceType === "per_m2" ? state.extras[extra.id].area : undefined;
      return { extra, area, subtotal: getExtraSubtotal(extra, area ?? 0) };
    });

  const extrasTotal = pricedExtras.reduce((sum, item) => sum + item.subtotal, 0);

  const pendingUpgrades: PendingUpgrade[] = catalog.characteristics.flatMap((characteristic) => {
    const optionId = state.upgrades[characteristic.id];
    const option = catalog.options.find((candidate) => candidate.id === optionId);
    return option ? [{ characteristic, option }] : [];
  });

  return {
    line,
    area: state.area,
    basePrice,
    includedFeatures: getIncludedFeatures(catalog, line.id),
    includedExtras: getIncludedExtras(catalog, line.id),
    pricedExtras,
    extrasTotal,
    pendingUpgrades,
    total: basePrice === null ? null : basePrice + extrasTotal,
  };
}
