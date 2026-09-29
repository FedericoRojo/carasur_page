import { EmptyNote } from "@/components/ui/EmptyNote";
import { Tag } from "@/components/ui/Tag";
import type { PendingUpgrade } from "@/lib/cotizador/types";

/** Recuadro compacto de mejoras "a presupuestar" (sin monto). */
export function PendingQuoteList({ items }: { items: PendingUpgrade[] }) {
  return (
    <div className="p-3 bg-surface-container-low rounded-lg border border-outline-variant/40 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">A presupuestar:</span>
        <Tag variant="subtle">Sin monto</Tag>
      </div>
      {items.length === 0 ? (
        <EmptyNote>Sin personalizaciones pendientes</EmptyNote>
      ) : (
        <ul className="text-xs text-on-surface-variant space-y-1">
          {items.map(({ option }) => (
            <li key={option.id} className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
              {option.title}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
