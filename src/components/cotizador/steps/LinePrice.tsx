import { formatUsd } from "@/lib/cotizador/format";
import type { Line } from "@/lib/cotizador/types";

const BOX_CLASSES = "text-sm font-semibold text-surface-container-lowest bg-surface-container-lowest/15 px-3 py-2 rounded";

/** Recuadro de precio de la tarjeta (sobre el detalle oscuro): por m² si la línea tiene precio, "a consultar" si no. */
export function LinePrice({ line }: { line: Line }) {
  if (line.pricePerDimension === null) {
    return (
      <div className={BOX_CLASSES}>
        Precio base: <span className="font-bold">A consultar / A definir</span>
      </div>
    );
  }

  return (
    <div className={`${BOX_CLASSES} flex justify-between items-center gap-2`}>
      <span>Precio por m²:</span>
      <span className="font-bold text-base">{formatUsd(line.pricePerDimension)} / m²</span>
    </div>
  );
}
