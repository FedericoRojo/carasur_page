import { cn } from "@/lib/cn";
import type { IncludedFeature } from "@/lib/cotizador/types";
import type { StepStatus } from "../StepTab";

const BAR_CLASSES: Record<StepStatus, string> = {
  active: "bg-primary",
  completed: "bg-primary/50",
  upcoming: "bg-surface-container-high",
};

const LABEL_CLASSES: Record<StepStatus, string> = {
  active: "text-ink font-semibold",
  completed: "text-ink font-medium",
  upcoming: "text-on-surface-variant font-medium hover:text-ink",
};

interface FeatureProgressProps {
  features: IncludedFeature[];
  currentIndex: number;
  onSelect: (index: number) => void;
}

/** Progreso interno de Personalización: un segmento por característica, clickeable para saltar a ella. */
export function FeatureProgress({ features, currentIndex, onSelect }: FeatureProgressProps) {
  const itemCount = features.length;
  const statusOf = (index: number): StepStatus => {
    if (index === currentIndex) return "active";
    return index < currentIndex ? "completed" : "upcoming";
  };

  return (
    <nav aria-label="Características a personalizar" className="space-y-3">
      <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider block">
        Característica {currentIndex + 1} de {itemCount}
      </span>
      <ol className="grid gap-2" style={{ gridTemplateColumns: `repeat(${itemCount}, minmax(0, 1fr))` }}>
        {features.map((feature, index) => {
          const status = statusOf(index);
          return (
            <li key={feature.characteristic.id} className="min-w-0">
              <button
                type="button"
                onClick={() => onSelect(index)}
                aria-current={status === "active" ? "step" : undefined}
                className="w-full text-left group"
              >
                <span className={cn("block h-1.5 rounded-full transition-colors", BAR_CLASSES[status])} />
                <span className={cn("block mt-2 text-xs truncate transition-colors", LABEL_CLASSES[status])}>
                  {feature.characteristic.title}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
