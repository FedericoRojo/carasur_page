"use client";

import { Button } from "@/components/ui/Button";
import { getSidebarTotalText } from "@/lib/cotizador/quote-texts";
import { LAST_STEP } from "@/lib/cotizador/steps";
import { useCotizador } from "./CotizadorContext";

/**
 * Barra inferior fija (como la de pasos arriba) con "Volver" / "Continuar" y el total acumulado
 * entre ambos. El total no se muestra en el primer paso, donde todavía no hay nada que sumar.
 * En el último paso no hay barra: el Resumen tiene su propia acción.
 */
export function StepFooter() {
  const { state, quote, actions } = useCotizador();
  if (state.step === LAST_STEP) return null;

  const isFirstStep = state.step === 1;
  const total = getSidebarTotalText(quote);

  return (
    <section className="sticky bottom-0 z-40 border-t border-outline-variant/30 bg-surface-container-lowest print:hidden">
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-3 grid grid-cols-2 sm:grid-cols-[auto_1fr_auto] items-center gap-3">
        {!isFirstStep && (
          <div className="col-span-2 sm:col-span-1 sm:col-start-2 sm:row-start-1 text-center" aria-live="polite">
            <span className="text-[11px] font-label-caps text-on-surface-variant block uppercase tracking-wider">
              Total estimado
            </span>
            <span className="font-headline-sm text-xl font-bold text-ink block">{total.amount}</span>
            <span className="text-[11px] text-on-surface-variant block">{total.note}</span>
          </div>
        )}
        {!isFirstStep && (
          <Button
            variant="outline"
            leadingIcon="arrow_back"
            className="px-6 py-3 justify-self-start sm:col-start-1 sm:row-start-1"
            onClick={actions.goToPreviousStep}
          >
            Volver
          </Button>
        )}
        <Button
          icon="arrow_forward"
          className="px-8 py-3.5 col-start-2 justify-self-end sm:col-start-3 sm:row-start-1"
          onClick={actions.goToNextStep}
        >
          Continuar
        </Button>
      </div>
    </section>
  );
}
