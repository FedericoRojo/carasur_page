"use client";

import type { ComponentType } from "react";
import { useEffect, useRef, useState } from "react";

import { getAdminCatalogForCotizador } from "@/lib/admin/services";
import type { Catalog, Id, StepNumber } from "@/lib/cotizador/types";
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

interface CotizadorProps {
  catalog: Catalog;
  /** Línea con la que arranca (la que se eligió en la landing). Sin ella, la del catálogo por defecto. */
  initialLineId?: Id;
}

export function Cotizador({ catalog, initialLineId }: CotizadorProps) {
  const [currentCatalog, setCurrentCatalog] = useState(catalog);
  useEffect(() => {
    const timer = window.setTimeout(() => setCurrentCatalog(getAdminCatalogForCotizador()), 0);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <CotizadorProvider
      key={JSON.stringify(currentCatalog)}
      catalog={currentCatalog}
      initialLineId={initialLineId}
    >
      {/* Un paso mide exactamente una pantalla: barra de pasos pegada arriba, barra de acciones pegada abajo. */}
      <div className="flex flex-col min-h-dvh">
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
  const isFirstRender = useRef(true);

  // Al pasar de paso (o de característica dentro de Personalización) se sube justo lo que mide
  // el header: así queda fuera de vista y la barra de pasos, que es `sticky top-0`, queda pegada
  // arriba con el contenido del paso completo debajo. En el primer render no se scrollea para no
  // esconder el header apenas carga la página.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const headerHeight = document.getElementById("site-header")?.offsetHeight ?? 0;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: headerHeight, behavior: reduceMotion ? "auto" : "smooth" });
  }, [state.step, state.featureIndex]);

  return (
    <div className="flex-1 w-full flex flex-col gap-6">
      <StepContent />
    </div>
  );
}
