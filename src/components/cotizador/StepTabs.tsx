"use client";

import { Fragment } from "react";

import { STEPS } from "@/lib/cotizador/steps";
import { useCotizador } from "./CotizadorContext";
import { StepTab, type StepStatus } from "./StepTab";

/** Barra de progreso superior: permite saltar a cualquier paso. */
export function StepTabs() {
  const { state, actions } = useCotizador();

  const statusOf = (step: number): StepStatus => {
    
    if (step === state.step) return "active";
    return step < state.step ? "completed" : "upcoming";
  };

  return (
    <section className="border-b border-outline-variant/30 bg-surface-container-lowest sticky top-0 z-40 print:hidden">
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-3">
        <div className="flex items-center justify-between overflow-x-auto gap-2 sm:gap-4">
          {STEPS.map((step, index) => (
            <Fragment key={step.number}>
              {index > 0 && <StepSeparator />}
              <StepTab
                number={step.number}
                label={step.label}
                status={statusOf(step.number)}
                onClick={() => actions.goToStep(step.number)}
              />
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}

function StepSeparator() {
  return (
    <span className="text-outline-variant font-light text-xs hidden sm:inline" aria-hidden="true">
      ———
    </span>
  );
}
