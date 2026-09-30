import { cn } from "@/lib/cn";
import { formatArea } from "@/lib/cotizador/format";

interface AreaPresetsProps {
  presets: number[];
  selectedArea: number;
  onSelect: (area: number) => void;
}

export function AreaPresets({ presets, selectedArea, onSelect }: AreaPresetsProps) {
  return (
    <div>
      <p className="text-xs text-on-surface-variant mb-3 font-medium">O seleccioná una medida predeterminada:</p>
      <div className="flex flex-wrap justify-center gap-2 lg:grid lg:grid-cols-5">
        {presets.map((area) => (
          <AreaPill key={area} area={area} selected={area === selectedArea} onClick={() => onSelect(area)} />
        ))}
      </div>
    </div>
  );
}

function AreaPill({ area, selected, onClick }: { area: number; selected: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "px-4 py-2 border rounded text-xs font-semibold hover:border-primary transition-all",
        selected ? "border-primary bg-primary" : "border-outline-variant/60",
      )}
    >
      <span className={selected ? "text-knockout-card" : undefined}>{formatArea(area)}</span>
    </button>
  );
}
