import {
  findLine,
  getIncludedExtras,
  getIncludedFeatures,
  getFeatureOptions,
  isExtraIncluded,
} from "./selectors";
import { BATHROOM_CHARACTERISTIC_ID, BATHROOM_OPTION_IDS } from "./bathrooms";
import type { Catalog, CotizadorState, Extra, PendingUpgrade, PricedExtra, Quote } from "./types";

export function getExtraSubtotal(extra: Extra, area: number): number {
  return extra.priceType === "per_m2" ? Math.round(extra.price * area) : extra.price;
}

/** Única fuente de verdad de la cotización: todo lo que muestra un precio lee de acá. */
export function calculateQuote(catalog: Catalog, state: CotizadorState): Quote {
  const line = findLine(catalog, state.lineId);
  const basePrice = line.pricePerDimension === null ? null : Math.round(line.pricePerDimension * state.area);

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

  const includedFeatures = getIncludedFeatures(catalog, line.id, state.area).map((feature) => {
    if (feature.characteristic.id !== BATHROOM_CHARACTERISTIC_ID) return feature;
    const optionId = state.bathrooms === 3 ? BATHROOM_OPTION_IDS.three : state.bathrooms === 2 ? BATHROOM_OPTION_IDS.two : BATHROOM_OPTION_IDS.one;
    const option = getFeatureOptions(catalog, feature, state.area).find((candidate) => candidate.id === optionId);
    return option ? { ...feature, option } : feature;
  });

  return {
    line,
    area: state.area,
    bathrooms: state.bathrooms,
    basePrice,
    includedFeatures,
    includedExtras: getIncludedExtras(catalog, line.id),
    pricedExtras,
    extrasTotal,
    pendingUpgrades,
    total: basePrice === null ? null : basePrice + extrasTotal,
  };
}
