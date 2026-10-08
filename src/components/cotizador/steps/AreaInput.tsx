"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { formatArea } from "@/lib/cotizador/format";
import { normalizeArea, type AreaAdjustment } from "@/lib/cotizador/selectors";
import type { SurfaceConfig } from "@/lib/cotizador/types";

interface AreaInputProps {
  area: number;
  config: SurfaceConfig;
  onChange: (area: number) => void;
}

interface Notice {
  /** Superficie resultante del ajuste; el aviso se oculta si la superficie cambia por otra vía. */
  area: number;
  adjustment: AreaAdjustment;
}

/** Visor grande de m² editable: el valor ingresado se ajusta al mínimo y al incremento configurados. */
export function AreaInput({ area, config, onChange }: AreaInputProps) {
  // null = no se está editando, se muestra la superficie actual.
  const [draft, setDraft] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const value = draft ?? String(area);

  function commit() {
    if (draft === null) return;
    setDraft(null);

    const typed = Number(draft);
    if (draft === "" || !Number.isFinite(typed)) return;

    const result = normalizeArea(typed, config);
    onChange(result.area);
    setNotice(result.adjustment ? { area: result.area, adjustment: result.adjustment } : null);
  }

  const visibleNotice = notice && notice.area === area ? notice : null;

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-center">
        <input
          id="superficie"
          name="superficie"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          aria-label="Superficie cubierta en m²"
          value={value}
          onChange={(event) => setDraft(event.target.value.replace(/\D/g, ""))}
          onFocus={(event) => event.target.select()}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
            if (event.key === "Escape") {
              setDraft(null);
              event.currentTarget.blur();
            }
          }}
          style={{ width: `${Math.max(value.length, 2) + 0.5}ch` }}
          className="font-display-lg text-5xl md:text-6xl font-bold text-ink tracking-tight text-center bg-transparent border-b-2 border-dashed border-outline-variant/60 hover:border-primary focus:border-primary focus:outline-none transition-colors"
        />
        <span className="text-xl md:text-2xl text-on-surface-variant font-medium ml-1">m²</span>
      </div>

      <p className="text-xs text-on-surface-variant flex items-center justify-center gap-1">
        <Icon name="edit" className="text-sm" />
        Escribí la superficie o elegí una medida (pasos de {formatArea(config.increment)})
      </p>

      <div aria-live="polite">
        {visibleNotice && (
          <p className="inline-flex items-center gap-2 text-xs font-medium text-ink bg-primary-container rounded px-3 py-2">
            <Icon name="info" className="text-base text-primary-strong" />
            {getNoticeText(visibleNotice, config)}
          </p>
        )}
      </div>
    </div>
  );
}

function getNoticeText(notice: Notice, config: SurfaceConfig): string {
  if (notice.adjustment === "belowMin") {
    return `La superficie mínima es ${formatArea(config.minValue)}. Se ajustó a ${formatArea(notice.area)}.`;
  }
  return `Solo se permite aumentar la dimensión de ${config.increment} en ${config.increment} m²`;
}
