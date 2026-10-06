import type { Id, IncludedFeature, Option } from "@/lib/cotizador/types";
import { OptionCard } from "./OptionCard";

interface FeatureGroupProps {
  feature: IncludedFeature;
  /** Opciones elegibles, incluida la de serie. */
  options: Option[];
  selectedOptionId: Id;
  onSelect: (optionId: Id) => void;
}

/** Un subpaso de Personalización: las opciones de una característica, de las que se elige una. */
export function FeatureGroup({ feature, options, selectedOptionId, onSelect }: FeatureGroupProps) {
  const { characteristic } = feature;
  const headingId = `feature-${characteristic.id}`;

  return (
    <section className="space-y-4">
      <div>
        <h3 id={headingId} className="font-headline-sm text-lg font-bold text-ink">
          {characteristic.title}
        </h3>
        <p className="text-xs text-on-surface-variant mt-0.5">{characteristic.description}</p>
      </div>

      <div
        role="radiogroup"
        aria-labelledby={headingId}
        className="grid grid-cols-1 sm:grid-cols-[repeat(auto-fit,minmax(16rem,1fr))] gap-6"
      >
        {options.map((option) => (
          <OptionCard
            key={option.id}
            option={option}
            included={option.id === feature.option.id}
            noAdditionalCost={feature.noAdditionalCost}
            selected={option.id === selectedOptionId}
            onSelect={() => onSelect(option.id)}
          />
        ))}
      </div>
    </section>
  );
}
