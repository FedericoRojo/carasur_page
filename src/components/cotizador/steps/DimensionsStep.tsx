"use client";

import { Card } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { formatBasePrice, getBaseCalculationLabel } from "@/lib/cotizador/quote-texts";
import { getAreaPresets } from "@/lib/cotizador/selectors";
import { useCotizador } from "../CotizadorContext";
import { AreaInput } from "./AreaInput";
import { AreaPresets } from "./AreaPresets";

export function DimensionsStep() {
  const { catalog, state, quote, actions } = useCotizador();

  return (
    <>
      <SectionHeader eyebrow="Paso 2 de 5" title="Superficie y Dimensiones" />

      <Card className="p-6 text-center space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 items-center">
          <div className="space-y-6">
            <span className="text-xs uppercase font-label-caps tracking-widest text-on-surface-variant block">
              Superficie Cubierta Proyectada
            </span>
            <AreaInput area={state.area} config={catalog.surfaceConfig} onChange={actions.setArea} />
          </div>

          <AreaPresets
            presets={getAreaPresets(catalog.surfaceConfig)}
            selectedArea={state.area}
            onSelect={actions.setArea}
          />
        </div>

        <div className="pt-4 border-t border-outline-variant/30 flex flex-col sm:flex-row items-center justify-between gap-3 bg-surface-container-low p-4 rounded-lg">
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
