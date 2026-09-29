"use client";

import { SectionHeader } from "@/components/ui/SectionHeader";
import { isExtraIncluded } from "@/lib/cotizador/selectors";
import { useCotizador } from "../CotizadorContext";
import { ExtraCard } from "./ExtraCard";

export function ExtrasStep() {
  const { catalog, state, quote, actions } = useCotizador();

  return (
    <>
      <SectionHeader
        eyebrow="Paso 4 de 4"
        title="Equipamiento y Espacios Exteriores"
        description="Agregá funcionalidad, diseño biofílico y confort exterior o térmico a tu módulo."
      />

      <div className="space-y-6">
        {catalog.extras.map((extra) => (
          <ExtraCard
            key={extra.id}
            extra={extra}
            selection={state.extras[extra.id]}
            includedInLine={isExtraIncluded(catalog, state.lineId, extra.id) ? quote.line.name : undefined}
            onToggle={(checked) => actions.toggleExtra(extra.id, checked)}
            onAreaChange={(area) => actions.setExtraArea(extra.id, area)}
          />
        ))}
      </div>
    </>
  );
}
