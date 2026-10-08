import Image from "next/image";

import { Icon } from "@/components/ui/Icon";
import { Tag } from "@/components/ui/Tag";
import { cn } from "@/lib/cn";
import type { Option } from "@/lib/cotizador/types";

interface OptionCardProps {
  option: Option;
  /** `true` si es la opción que la línea trae de serie; las demás se presupuestan en el anteproyecto. */
  included: boolean;
  /** `true` para opciones especiales que no tienen costo adicional, como baños. */
  noAdditionalCost?: boolean;
  selected: boolean;
  onSelect: () => void;
}

/** Una opción elegible de una característica, dentro de un grupo de elección única. */
export function OptionCard({ option, included, noAdditionalCost = false, selected, onSelect }: OptionCardProps) {
  const includedOrFree = included || noAdditionalCost;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "group text-left bg-surface-container-lowest rounded-xl p-4 cursor-pointer hover:border-primary transition-all flex flex-col",
        selected ? "border-2 border-primary ring-2 ring-primary" : "border border-outline-variant/60",
      )}
    >
      {option.photo && (
        <div className="relative h-24 rounded-lg overflow-hidden mb-3 bg-surface-container">
          <Image
            src={option.photo}
            alt={option.title}
            fill
            sizes="(min-width: 1280px) 576px, (min-width: 640px) 50vw, 100vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            unoptimized
          />
        </div>
      )}

      <div className="flex items-start justify-between gap-3">
        <span className="text-sm font-bold text-ink">{option.title}</span>
        <Icon
          name={selected ? "radio_button_checked" : "radio_button_unchecked"}
          className={cn("text-xl flex-shrink-0", selected ? "text-primary" : "text-outline-variant")}
        />
      </div>
      <p className="text-xs text-on-surface-variant mt-1 leading-relaxed flex-1">{option.description}</p>

      <Tag variant={includedOrFree ? "included" : "pending"} className="mt-4 self-start">
        {included ? "Incluido de serie" : noAdditionalCost ? "Sin costo adicional" : "A presupuestar"}
      </Tag>
    </button>
  );
}
