import { formatUsd } from "@/lib/cotizador/format";
import type { Line } from "@/lib/cotizador/types";

/** Recuadro de precio de la tarjeta: por m² si la línea tiene precio, "a consultar" si no. */
export function LinePrice({ line }: { line: Line }) {
  if (line.pricePerDimension === null) {
    return (
      <div className="text-sm font-semibold text-ink mb-4 bg-surface-container-low px-3 py-2 rounded">
        Precio base: <span className="font-bold text-on-surface-variant">A consultar / A definir</span>
      </div>
    );
  }

  return (
    <div className="text-sm font-semibold text-ink mb-4 bg-surface-container-high px-3 py-2 rounded flex justify-between items-center gap-2">
      <span>Precio por m²:</span>
      <span className="font-bold text-base text-ink">{formatUsd(line.pricePerDimension)} / m²</span>
    </div>
  );
}
