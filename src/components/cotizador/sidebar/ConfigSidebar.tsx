"use client";

import { Card } from "@/components/ui/Card";
import { getSidebarTotalText } from "@/lib/cotizador/quote-texts";
import { useCotizador } from "../CotizadorContext";
import { PendingQuoteList } from "./PendingQuoteList";
import { SidebarBreakdown } from "./SidebarBreakdown";
import { SidebarPreview } from "./SidebarPreview";

/** Columna derecha fija con el resumen en vivo de la configuración. */
export function ConfigSidebar() {
  const { quote } = useCotizador();
  const total = getSidebarTotalText(quote);

  return (
    <aside className="w-full lg:w-96 flex-shrink-0 print:hidden">
      <Card className="sticky top-28 p-6 shadow-sm space-y-6">
        <SidebarPreview line={quote.line} area={quote.area} />

        <div>
          <h2 className="font-headline-sm text-lg font-bold text-ink mb-1">Tu Configuración</h2>
          <p className="text-xs text-on-surface-variant">Resumen en vivo de componentes elegidos</p>
        </div>

        <SidebarBreakdown quote={quote} />
        <PendingQuoteList items={quote.pendingUpgrades} />

        <div className="pt-2">
          <span className="text-xs font-label-caps text-on-surface-variant block uppercase">Estimación actual</span>
          <p className="font-headline-md text-3xl font-bold text-ink mt-0.5">{total.amount}</p>
          <p className="text-[11px] text-on-surface-variant mt-1 leading-tight">{total.note}</p>
        </div>
      </Card>
    </aside>
  );
}
