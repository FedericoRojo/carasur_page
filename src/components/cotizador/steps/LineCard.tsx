import Image from "next/image";

import { CheckListItem } from "@/components/ui/CheckListItem";
import { cn } from "@/lib/cn";
import type { Line } from "@/lib/cotizador/types";
import { LinePrice } from "./LinePrice";

interface LineCardProps {
  line: Line;
  /** Títulos del equipamiento de serie (opciones incluidas + extras incluidos). */
  includedItems: string[];
  selected: boolean;
  onSelect: () => void;
}

export function LineCard({ line, includedItems, selected, onSelect }: LineCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "group relative text-left bg-surface-container-lowest rounded-xl p-5 cursor-pointer hover:border-primary transition-all flex flex-col justify-between",
        selected ? "border-2 border-primary ring-2 ring-primary" : "border border-outline-variant/60",
      )}
    >
      <div>
        <div className="relative h-44 rounded-lg overflow-hidden mb-4 bg-surface-container">
          <Image
            src={line.photo}
            alt={`Línea ${line.name}`}
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>
        <h3 className="font-headline-sm text-xl font-bold text-ink mb-1 uppercase">{line.name}</h3>
        <p className="text-xs text-on-surface-variant leading-relaxed mb-3">{line.description}</p>
        <LinePrice line={line} />
      </div>

      <div className="border-t border-outline-variant/30 pt-3 mt-2">
        <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider block mb-2">
          Equipamiento incluido de serie:
        </span>
        <ul className="text-xs space-y-1.5 text-on-surface-variant">
          {includedItems.map((item) => (
            <CheckListItem key={item}>{item}</CheckListItem>
          ))}
        </ul>
      </div>
    </button>
  );
}
