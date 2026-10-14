/*
 * Modelo de datos del cotizador. Replica las tablas que va a administrar
 * el futuro panel de administración (LINE, CHARACTERISTIC, OPTION,
 * LINE_CHARACTERISTIC, LINE_EXTRA, EXTRA, SURFACE_CONFIG).
 */

export type Id = string;
export type BathroomCount = 1 | 2 | 3;

export interface Line {
  id: Id;
  name: string;
  slug: string;
  /** Precio en USD por m². `null` = la línea se presupuesta a medida. */
  pricePerDimension: number | null;
  photo?: string;
  description: string | null;
  active: boolean;
}

export interface Characteristic {
  id: Id;
  title: string;
  description: string;
  active: boolean;
}

export interface Option {
  id: Id;
  characteristicId: Id;
  title: string;
  photo?: string;
  description: string;
  active: boolean;
}

/** Qué opción de cada característica viene de serie en una línea. */
export interface LineCharacteristic {
  lineId: Id;
  includedOptionId: Id;
  /** Si es `true`, el cliente puede cambiar esta característica en el paso de personalización. */
  showInCotizador: boolean;
}

/** Extras que ya vienen incluidos de serie en una línea. */
export interface LineExtra {
  lineId: Id;
  extraId: Id;
}

export type ExtraPriceType = "fixed" | "per_m2";

export interface Extra {
  id: Id;
  title: string;
  description: string;
  photo?: string;
  /** Precio en USD: total si `fixed`, por m² si `per_m2`. */
  price: number;
  priceType: ExtraPriceType;
  active: boolean;
}

export interface SurfaceConfig {
  id: Id;
  minValue: number;
  increment: number;
}

export interface Catalog {
  lines: Line[];
  characteristics: Characteristic[];
  options: Option[];
  lineCharacteristics: LineCharacteristic[];
  lineExtras: LineExtra[];
  extras: Extra[];
  surfaceConfig: SurfaceConfig;
  defaultLineId: Id;
}

/* ---------- Estado del cotizador ---------- */

export type StepNumber = 1 | 2 | 3 | 4 | 5;

export interface ExtraSelection {
  selected: boolean;
  /** m² elegidos, solo para extras `per_m2`. */
  area: number;
}

export interface CotizadorState {
  step: StepNumber;
  /** Subpaso dentro de Personalización: índice de la característica personalizable que se muestra. */
  featureIndex: number;
  lineId: Id;
  area: number;
  bathrooms: BathroomCount;
  /** characteristicId → optionId elegida como mejora. Sin entrada = queda la opción de serie. */
  upgrades: Record<Id, Id>;
  extras: Record<Id, ExtraSelection>;
}

/* ---------- Resultado de la cotización ---------- */

export interface IncludedFeature {
  characteristic: Characteristic;
  option: Option;
  customizable: boolean;
  /** La selección no agrega costo y no debe aparecer como pendiente de presupuesto. */
  noAdditionalCost?: boolean;
}

export interface PricedExtra {
  extra: Extra;
  /** m² cotizados, solo para extras `per_m2`. */
  area?: number;
  subtotal: number;
}

export interface PendingUpgrade {
  characteristic: Characteristic;
  option: Option;
}

export interface Quote {
  line: Line;
  area: number;
  bathrooms: BathroomCount;
  /** `null` cuando la línea no tiene precio por m². */
  basePrice: number | null;
  includedFeatures: IncludedFeature[];
  includedExtras: Extra[];
  pricedExtras: PricedExtra[];
  extrasTotal: number;
  pendingUpgrades: PendingUpgrade[];
  /** `null` cuando no se puede calcular un total cerrado. */
  total: number | null;
}
