import { EmptyNote } from "@/components/ui/EmptyNote";
import { Icon } from "@/components/ui/Icon";
import type { PendingUpgrade } from "@/lib/cotizador/types";

interface PendingItemsBoxProps {
  number: number;
  items: PendingUpgrade[];
}

/** Mejoras elegidas que no tienen precio: se computan en la propuesta comercial. */
export function PendingItemsBox({ number, items }: PendingItemsBoxProps) {
  return (
    <section className="bg-surface-container-low border border-outline-variant/50 rounded-xl p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-secondary" />
          <h4 className="text-xs font-bold text-ink uppercase tracking-wider">
            {number}. Ítems a Presupuestar en Anteproyecto
          </h4>
        </div>
        <span className="text-[11px] font-semibold text-secondary px-2.5 py-0.5 rounded bg-secondary-container/40">
          Sin impacto numérico inmediato
        </span>
      </div>
      <p className="text-xs text-on-surface-variant">
        Estas opciones requieren memoria técnica específica y se computarán formalmente en tu propuesta comercial:
      </p>

      {items.length === 0 ? (
        <EmptyNote>Ningún componente pendiente de presupuestación especial.</EmptyNote>
      ) : (
        <ul className="space-y-1.5 text-xs">
          {items.map(({ option }) => (
            <li key={option.id} className="flex justify-between items-center gap-4 py-1 border-b border-outline-variant/20">
              <span className="text-ink font-medium flex items-center gap-1.5">
                <Icon name="pending" className="text-sm text-secondary" />
                {option.title}
              </span>
              <span className="text-secondary font-semibold text-right">A presupuestar en anteproyecto</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
