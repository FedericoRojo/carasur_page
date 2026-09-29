"use client";

import { Card } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { formatArea } from "@/lib/cotizador/format";
import { formatBasePrice, getBaseCalculationLabel } from "@/lib/cotizador/quote-texts";
import { getAreaPresets } from "@/lib/cotizador/selectors";
import { useCotizador } from "../CotizadorContext";
import { AreaInput } from "./AreaInput";
import { AreaPresets } from "./AreaPresets";

export function DimensionsStep() {
  const { catalog, state, quote, actions } = useCotizador();
  const { minValue, increment } = catalog.surfaceConfig;

  return (
    <>
      <SectionHeader
        eyebrow="Paso 2 de 4"
        title="Superficie y Dimensiones"
        description={`Elegí o escribí los metros cuadrados cubiertos de tu módulo. Sistema modular flexible en pasos de ${formatArea(increment)} (mínimo ${formatArea(minValue)}).`}
      />

      <Card className="p-8 text-center space-y-6">
        <span className="text-xs uppercase font-label-caps tracking-widest text-on-surface-variant block">
          Superficie Cubierta Proyectada
        </span>

        <AreaInput area={state.area} config={catalog.surfaceConfig} onChange={actions.setArea} />

        <AreaPresets
          presets={getAreaPresets(catalog.surfaceConfig)}
          selectedArea={state.area}
          onSelect={actions.setArea}
        />

        <div className="pt-6 border-t border-outline-variant/30 flex flex-col sm:flex-row items-center justify-between gap-3 bg-surface-container-low p-4 rounded-lg">
          <div className="text-left">
            <span className="text-xs font-label-caps uppercase text-on-surface-variant block">
              Subtotal Base según Línea Seleccionada
            </span>
            <span className="text-sm font-semibold text-ink">{getBaseCalculationLabel(quote)}</span>
          </div>
          <div className="text-xl font-bold text-ink">{formatBasePrice(quote, "Precio base: A presupuestar")}</div>
        </div>
      </Card>
    </>
  );
}
