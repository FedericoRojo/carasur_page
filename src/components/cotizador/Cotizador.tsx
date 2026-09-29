"use client";

import type { ComponentType } from "react";

import type { Catalog, StepNumber } from "@/lib/cotizador/types";
import { CotizadorProvider, useCotizador } from "./CotizadorContext";
import { StepFooter } from "./StepFooter";
import { StepTabs } from "./StepTabs";
import { DimensionsStep } from "./steps/DimensionsStep";
import { ExtrasStep } from "./steps/ExtrasStep";
import { LineStep } from "./steps/LineStep";
import { PersonalizationStep } from "./steps/PersonalizationStep";
import { SummaryStep } from "./steps/SummaryStep";

const STEP_COMPONENTS: Record<StepNumber, ComponentType> = {
  1: LineStep,
  2: DimensionsStep,
  3: PersonalizationStep,
  4: ExtrasStep,
  5: SummaryStep,
};

export function Cotizador({ catalog }: { catalog: Catalog }) {
  return (
    <CotizadorProvider catalog={catalog}>
      {/* Alto mínimo = pantalla menos el header fijo (4rem, el `pt-16` del body): la barra inferior queda siempre abajo. */}
      <div className="flex flex-col min-h-[calc(100dvh-4rem)]">
        <StepTabs />
        <main className="flex-1 w-full flex flex-col max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-6">
          <ActiveStep />
        </main>
        <StepFooter />
      </div>
    </CotizadorProvider>
  );
}

function ActiveStep() {
  const { state } = useCotizador();
  const StepContent = STEP_COMPONENTS[state.step];

  return (
    <div className="flex-1 w-full flex flex-col gap-6">
      <StepContent />
    </div>
  );
}
