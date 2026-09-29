"use client";

import { Button } from "@/components/ui/Button";
import { getCustomizableFeatures } from "@/lib/cotizador/selectors";
import { getStep, PERSONALIZATION_STEP, type StepDefinition } from "@/lib/cotizador/steps";
import type { Catalog, CotizadorState } from "@/lib/cotizador/types";
import { useCotizador } from "./CotizadorContext";

/** Botones "Volver" / "Continuar" al pie de cada paso. En Personalización recorren sus características. */
export function StepFooter() {
  const { catalog, state, actions } = useCotizador();
  const nextAction = getNextAction(catalog, state);
  const isFirstStep = state.step === 1;

  return (
    <div className={isFirstStep ? "flex justify-end pt-4" : "flex justify-between items-center pt-4"}>
      {!isFirstStep && (
        <Button variant="outline" leadingIcon="arrow_back" className="px-6 py-3" onClick={actions.goToPreviousStep}>
          Volver
        </Button>
      )}
      <Button icon={nextAction.icon} className="px-8 py-3.5" onClick={actions.goToNextStep}>
        {nextAction.label}
      </Button>
    </div>
  );
}

/** Dentro de Personalización el botón anuncia la próxima característica; en la última, el paso siguiente. */
function getNextAction(catalog: Catalog, state: CotizadorState): StepDefinition["nextAction"] {
  const stepAction = getStep(state.step).nextAction;
  if (state.step !== PERSONALIZATION_STEP) return stepAction;

  const nextFeature = getCustomizableFeatures(catalog, state.lineId)[state.featureIndex + 1];
  return nextFeature ? { label: `Siguiente: ${nextFeature.characteristic.title}`, icon: "arrow_forward" } : stepAction;
}
