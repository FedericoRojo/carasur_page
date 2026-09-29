"use client";

import { SectionHeader } from "@/components/ui/SectionHeader";
import { getStandardEquipment } from "@/lib/cotizador/selectors";
import { useCotizador } from "../CotizadorContext";
import { LineCard } from "./LineCard";

export function LineStep() {
  const { catalog, state, actions } = useCotizador();

  return (
    <>
      <SectionHeader
        as="h1"
        eyebrow="Paso 1 de 4"
        title="Elegí tu Línea de Diseño"
        description="Cada línea de Cara Sur está concebida con estándares constructivos premium y diferentes niveles de equipamiento de base."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {catalog.lines.map((line) => (
          <LineCard
            key={line.id}
            line={line}
            includedItems={getStandardEquipment(catalog, line.id)}
            selected={line.id === state.lineId}
            onSelect={() => actions.selectLine(line.id)}
          />
        ))}
      </div>
    </>
  );
}
