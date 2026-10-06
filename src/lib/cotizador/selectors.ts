import { AREA_PRESETS_COUNT } from "./constants";
import { BATHROOM_CHARACTERISTIC_ID, BATHROOM_OPTION_IDS, maxBathroomsForArea } from "./bathrooms";
import type { Catalog, Extra, Id, IncludedFeature, Line, Option, SurfaceConfig } from "./types";

export function findLine(catalog: Catalog, lineId: Id): Line {
  const line = catalog.lines.find((candidate) => candidate.id === lineId);
  if (!line) throw new Error(`Línea inexistente: ${lineId}`);
  return line;
}

/** "Premium" → "Línea Premium" */
export function lineTitle(line: Line): string {
  return `Línea ${line.name}`;
}

/** Opciones que vienen de serie en la línea, en el orden de las características. */
export function getIncludedFeatures(catalog: Catalog, lineId: Id, area?: number): IncludedFeature[] {
  const features: IncludedFeature[] = [];

  for (const characteristic of catalog.characteristics) {
    const lineCharacteristic = catalog.lineCharacteristics.find(
      (lc) =>
        lc.lineId === lineId &&
        findOption(catalog, lc.includedOptionId)?.characteristicId === characteristic.id,
    );
    if (!lineCharacteristic) continue;

    const option = findOption(catalog, lineCharacteristic.includedOptionId);
    if (!option) continue;

    features.push({ characteristic, option, customizable: lineCharacteristic.showInCotizador });
  }

  if (area !== undefined && maxBathroomsForArea(area) > 1) {
    features.push({
      characteristic: {
        id: BATHROOM_CHARACTERISTIC_ID,
        title: "Baños",
        description: "Cantidad de baños incluidos en la vivienda.",
        active: true,
      },
      option: {
        id: BATHROOM_OPTION_IDS.one,
        characteristicId: BATHROOM_CHARACTERISTIC_ID,
        title: "1 baño",
        description: "Incluido sin costo adicional.",
        active: true,
      },
      customizable: true,
      noAdditionalCost: true,
    });
  }

  return features;
}

/** Opciones a las que se puede mejorar una característica (todas menos la incluida). */
export function getUpgradeAlternatives(catalog: Catalog, feature: IncludedFeature, area?: number): Option[] {
  if (feature.characteristic.id === BATHROOM_CHARACTERISTIC_ID) {
    const alternatives: Option[] = [
      {
        id: BATHROOM_OPTION_IDS.two,
        characteristicId: BATHROOM_CHARACTERISTIC_ID,
        title: "2 baños",
        description: "Sin costo adicional.",
        active: true,
      },
    ];
    if (area !== undefined && maxBathroomsForArea(area) >= 3) alternatives.push({
        id: BATHROOM_OPTION_IDS.three,
        characteristicId: BATHROOM_CHARACTERISTIC_ID,
        title: "3 baños",
        description: "Sin costo adicional. El tercero es toilette.",
        active: true,
      });
    return alternatives;
  }
  return catalog.options.filter(
    (option) =>
      option.characteristicId === feature.characteristic.id && option.id !== feature.option.id,
  );
}

/** Todas las opciones elegibles de una característica, empezando por la de serie. */
export function getFeatureOptions(catalog: Catalog, feature: IncludedFeature, area?: number): Option[] {
  return [feature.option, ...getUpgradeAlternatives(catalog, feature, area)];
}

export function getCustomizableFeatures(catalog: Catalog, lineId: Id, area?: number): IncludedFeature[] {
  const features = getIncludedFeatures(catalog, lineId, area).filter((feature) => feature.customizable);
  return features;
}

export function isExtraIncluded(catalog: Catalog, lineId: Id, extraId: Id): boolean {
  return catalog.lineExtras.some((le) => le.lineId === lineId && le.extraId === extraId);
}

export function getIncludedExtras(catalog: Catalog, lineId: Id): Extra[] {
  return catalog.extras.filter((extra) => isExtraIncluded(catalog, lineId, extra.id));
}

/** Todo lo que la línea trae de serie (terminaciones + extras incluidos), como textos. */
export function getStandardEquipment(catalog: Catalog, lineId: Id, area?: number): string[] {
  return [
    ...getIncludedFeatures(catalog, lineId, area).map((feature) => feature.option.title),
    ...getIncludedExtras(catalog, lineId).map((extra) => extra.title),
  ];
}

/** Medidas predeterminadas: mínimo + n × incremento. */
export function getAreaPresets(config: SurfaceConfig, count = AREA_PRESETS_COUNT): number[] {
  return Array.from({ length: count }, (_, index) => config.minValue + index * config.increment);
}

export type AreaAdjustment = "belowMin" | "roundedUp";

/**
 * Ajusta una superficie ingresada a mano al sistema modular: nunca menos que el
 * mínimo y siempre en pasos del incremento, redondeando hacia arriba.
 */
export function normalizeArea(
  value: number,
  config: SurfaceConfig,
): { area: number; adjustment: AreaAdjustment | null } {
  if (value < config.minValue) return { area: config.minValue, adjustment: "belowMin" };

  const steps = Math.ceil((value - config.minValue) / config.increment);
  const area = config.minValue + steps * config.increment;
  return { area, adjustment: area === value ? null : "roundedUp" };
}

function findOption(catalog: Catalog, optionId: Id): Option | undefined {
  return catalog.options.find((option) => option.id === optionId);
}
