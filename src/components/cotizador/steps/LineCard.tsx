import Image from "next/image";

import { CheckListItem } from "@/components/ui/CheckListItem";
import { Icon } from "@/components/ui/Icon";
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

/**
 * Tarjeta de línea: foto grande con el nombre. Al pasar el mouse (o con foco de teclado)
 * se superpone el detalle: descripción, precio por m² y equipamiento de serie.
 * Sin foto, la tarjeta se achica y muestra el nombre y el detalle directamente.
 */
export function LineCard({ line, includedItems, selected, onSelect }: LineCardProps) {
  const hasPhoto = Boolean(line.photo);
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "group relative text-left rounded-xl overflow-hidden cursor-pointer transition-all flex flex-col h-full focus-visible:outline-none",
        hasPhoto ? "bg-surface-container-lowest" : "bg-ink",
        selected ? "ring-4 ring-primary" : "ring-1 ring-outline-variant/60 hover:ring-2 hover:ring-primary",
      )}
    >
      {line.photo && (
        <div className="relative h-56 md:h-auto md:flex-1 md:min-h-64 bg-surface-container">
          <Image src={line.photo} alt={`Línea ${line.name}`} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" unoptimized />
          <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-ink/80 via-ink/30 to-transparent px-5 pt-12 pb-4 transition-opacity duration-300 group-hover:opacity-0 group-focus-visible:opacity-0">
            <h3 className="font-headline-sm text-2xl font-bold uppercase text-surface-container-lowest">{line.name}</h3>
          </div>
        </div>
      )}

      {selected && (
        // Sin relleno: el aro y el check leen como un recorte real sobre la foto.
        <span className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-transparent ring-2 ring-surface-container-lowest flex items-center justify-center text-surface-container-lowest">
          <Icon name="check" className="text-lg" />
        </span>
      )}

      <div
        className={cn(
          "p-4 flex flex-col gap-2",
          hasPhoto && "absolute inset-0 overflow-y-auto bg-ink/70 backdrop-blur-[2px]",
          hasPhoto && "opacity-0 translate-y-2 transition-all duration-300",
          hasPhoto &&
            "group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0",
          // En pantallas táctiles (sin hover) el detalle queda fijo debajo de la foto.
          hasPhoto &&
            "[@media(hover:none)]:static [@media(hover:none)]:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:bg-ink",
        )}
      >
        {hasPhoto ? (
          <span
            aria-hidden="true"
            className="font-headline-sm text-xl font-bold text-surface-container-lowest uppercase [@media(hover:none)]:hidden"
          >
            {line.name}
          </span>
        ) : (
          <h3 className="font-headline-sm text-2xl font-bold uppercase text-surface-container-lowest pr-10">{line.name}</h3>
        )}
        <p className="text-xs text-surface-container-lowest/85 leading-relaxed">{line.description}</p>
        <LinePrice line={line} />
        <div>
          <span className="text-[11px] font-bold text-surface-container-lowest/70 uppercase tracking-wider block mb-2">
            Equipamiento incluido de serie:
          </span>
          <ul className="text-xs space-y-0.5 text-surface-container-lowest/90">
            {includedItems.map((item) => (
              <CheckListItem key={item} iconClassName="text-primary">
                {item}
              </CheckListItem>
            ))}
          </ul>
        </div>
      </div>
    </button>
  );
}
