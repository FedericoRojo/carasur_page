import { PriceRow } from "@/components/ui/PriceRow";
import { formatArea, formatUsd } from "@/lib/cotizador/format";
import { formatBasePrice } from "@/lib/cotizador/quote-texts";
import { lineTitle } from "@/lib/cotizador/selectors";
import type { Quote } from "@/lib/cotizador/types";

/** Desglose en vivo: línea, superficie y extras con precio. */
export function SidebarBreakdown({ quote }: { quote: Quote }) {
  return (
    <div className="space-y-3 text-xs border-y border-outline-variant/30 py-4 text-on-surface-variant">
      <PriceRow
        label={<span className="font-medium text-on-surface">{lineTitle(quote.line)}</span>}
        value={formatBasePrice(quote, "A presupuestar")}
        valueClassName="font-bold"
      />
      <PriceRow label="Superficie" value={formatArea(quote.area)} />
      {quote.pricedExtras.map(({ extra, area, subtotal }) => (
        <PriceRow
          key={extra.id}
          label={area === undefined ? extra.title : `${extra.title} (${formatArea(area)})`}
          value={`+ ${formatUsd(subtotal)}`}
        />
      ))}
    </div>
  );
}
