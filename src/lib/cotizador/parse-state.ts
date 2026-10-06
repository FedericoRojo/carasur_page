import { normalizeBathrooms } from "./bathrooms";
import type { CotizadorState, ExtraSelection, StepNumber } from "./types";

const STEPS: readonly StepNumber[] = [1, 2, 3, 4, 5];

/** Tope por superficie: evita que un área absurda termine multiplicando precios. */
const MAX_AREA = 10_000;

/**
 * Reconstruye el estado del cotizador a partir del JSON recibido, para que el servidor
 * vuelva a calcular la cotización con `calculateQuote` en vez de confiar en importes
 * que podrían venir manipulados. Los ids desconocidos no se filtran acá: los selectores
 * y el pricing ya los ignoran cuando no existen en el catálogo.
 */
export function parseCotizadorState(payload: unknown): CotizadorState | null {
  if (typeof payload !== "object" || payload === null) return null;
  const raw = payload as Record<string, unknown>;

  const lineId = typeof raw.lineId === "string" ? raw.lineId : null;
  if (!lineId) return null;

  return {
    step: STEPS.includes(raw.step as StepNumber) ? (raw.step as StepNumber) : 1,
    featureIndex: wholeNumber(raw.featureIndex, 0),
    lineId,
    area: positiveNumber(raw.area),
    bathrooms: normalizeBathrooms(numberValue(raw.bathrooms, 1), positiveNumber(raw.area)),
    upgrades: stringRecord(raw.upgrades),
    extras: extrasRecord(raw.extras),
  };
}

function numberValue(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function extrasRecord(payload: unknown): Record<string, ExtraSelection> {
  const source = isRecord(payload) ? payload : {};
  const extras: Record<string, ExtraSelection> = {};

  for (const [id, value] of Object.entries(source)) {
    if (!isRecord(value)) continue;
    extras[id] = { selected: value.selected === true, area: positiveNumber(value.area) };
  }

  return extras;
}

function stringRecord(payload: unknown): Record<string, string> {
  const source = isRecord(payload) ? payload : {};
  const record: Record<string, string> = {};

  for (const [key, value] of Object.entries(source)) {
    if (typeof value === "string") record[key] = value;
  }

  return record;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** Un `NaN` o un Infinity del JSON mostrarían "NaN m²" en el email, así que se caen a 0. */
function positiveNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? Math.min(Math.round(value), MAX_AREA)
    : 0;
}

function wholeNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : fallback;
}
