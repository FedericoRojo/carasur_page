import type { StepNumber } from "./types";

export interface StepDefinition {
  number: StepNumber;
  label: string;
  /** Texto e ícono del botón que avanza desde este paso. */
  nextAction: { label: string; icon: string };
}

export const STEPS: readonly StepDefinition[] = [
  { number: 1, label: "Línea", nextAction: { label: "Continuar a Dimensiones", icon: "arrow_forward" } },
  { number: 2, label: "Dimensiones", nextAction: { label: "Continuar a Personalización", icon: "arrow_forward" } },
  { number: 3, label: "Personalización", nextAction: { label: "Continuar a Extras", icon: "arrow_forward" } },
  { number: 4, label: "Extras", nextAction: { label: "Ver Resumen Final", icon: "check_circle" } },
  { number: 5, label: "Resumen", nextAction: { label: "Consultar por WhatsApp", icon: "chat" } },
];

export const LAST_STEP: StepNumber = 5;

/** Paso con subpasos internos: uno por característica personalizable de la línea. */
export const PERSONALIZATION_STEP: StepNumber = 3;

export function getStep(step: StepNumber): StepDefinition {
  return STEPS[step - 1];
}
