import type { BathroomCount } from "./types";

export const BATHROOM_CHARACTERISTIC_ID = "bathrooms";
export const BATHROOM_OPTION_IDS = {
  one: "bathrooms-1",
  two: "bathrooms-2",
  three: "bathrooms-3",
} as const;
export const SECOND_BATHROOM_MIN_AREA = 60;
export const THIRD_BATHROOM_MIN_AREA = 100;

export function maxBathroomsForArea(area: number): BathroomCount {
  if (area >= THIRD_BATHROOM_MIN_AREA) return 3;
  if (area >= SECOND_BATHROOM_MIN_AREA) return 2;
  return 1;
}

export function normalizeBathrooms(value: number, area: number): BathroomCount {
  const requested = value === 3 ? 3 : value === 2 ? 2 : 1;
  return Math.min(requested, maxBathroomsForArea(area)) as BathroomCount;
}
