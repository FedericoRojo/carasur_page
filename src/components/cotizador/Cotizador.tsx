"use client";

import type { ComponentType } from "react";

import { LAST_STEP } from "@/lib/cotizador/steps";
import type { Catalog, StepNumber } from "@/lib/cotizador/types";
import { CotizadorProvider, useCotizador } from "./CotizadorContext";
import { ConfigSidebar } from "./sidebar/ConfigSidebar";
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
      <StepTabs />
      <main className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-10">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
          <ActiveStep />
          <ConfigSidebar />
        </div>
      </main>
    </CotizadorProvider>
  );
}

function ActiveStep() {
  const { state } = useCotizador();
  const StepContent = STEP_COMPONENTS[state.step];
  const hasFooter = state.step !== LAST_STEP;

  return (
    <div className="flex-1 w-full min-w-0 space-y-8">
      <StepContent />
      {hasFooter && <StepFooter />}
    </div>
  );
}
