import type { StepNumber } from "./types";

export interface StepDefinition {
  number: StepNumber;
  label: string;
}

export const STEPS: readonly StepDefinition[] = [
  { number: 1, label: "Línea" },
  { number: 2, label: "Dimensiones" },
  { number: 3, label: "Personalización" },
  { number: 4, label: "Extras" },
  { number: 5, label: "Resumen" },
];

export const LAST_STEP: StepNumber = 5;

/** Paso con subpasos internos: uno por característica personalizable de la línea. */
export const PERSONALIZATION_STEP: StepNumber = 3;
