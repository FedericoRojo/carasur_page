"use client";

import { Card } from "@/components/ui/Card";
import { CheckListItem } from "@/components/ui/CheckListItem";
import { EmptyNote } from "@/components/ui/EmptyNote";
import { PriceRow } from "@/components/ui/PriceRow";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { formatArea, formatUsd } from "@/lib/cotizador/format";
import { formatBasePrice, getSummaryTotalText } from "@/lib/cotizador/quote-texts";
import { getStandardEquipment, lineTitle } from "@/lib/cotizador/selectors";
import type { PricedExtra } from "@/lib/cotizador/types";
import { useCotizador } from "../CotizadorContext";
import { PendingItemsBox } from "./PendingItemsBox";
import { SummaryActions } from "./SummaryActions";
import { SummarySection } from "./SummarySection";

const LINE_ITEM_CLASSES = "text-sm text-on-surface py-1.5 border-b border-outline-variant/10";

export function SummaryStep() {
  const { catalog, quote, actions } = useCotizador();
  const title = lineTitle(quote.line);
  const total = getSummaryTotalText(quote);

  return (
    <>
      <SectionHeader
        eyebrow="Paso 5 de 5 — Configuración Completa"
        title="Presupuesto Estimado"
        description="Revisá el desglose técnico de tu módulo antes de iniciar el contacto con nuestro equipo de arquitectura."
      />

      <Card className="p-6 md:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center pb-6 border-b border-outline-variant/30 gap-4">
          <div>
            <span className="text-xs uppercase font-label-caps text-on-surface-variant tracking-wider">
              Proyecto Modular Cara Sur
            </span>
            <h3 className="font-headline-md text-2xl font-bold text-ink">
              {title} — {formatArea(quote.area)} cubiertos
            </h3>
            <p className="text-xs text-on-surface-variant mt-1">
              Estructura modular en seco, aislación continua y carpintería de alta prestación.
            </p>
          </div>
          <button
            type="button"
            onClick={() => actions.goToStep(1)}
            className="text-xs font-semibold underline text-on-surface-variant hover:text-primary-strong self-start sm:self-auto print:hidden"
          >
            Modificar línea
          </button>
        </div>

        <SummarySection number={1} title="Modelo Base">
          <PriceRow
            label={`Módulo Base ${title} (${formatArea(quote.area)})`}
            value={formatBasePrice(quote, "A presupuestar / A consultar")}
            valueClassName="font-bold"
            className="text-sm text-on-surface py-2 border-b border-outline-variant/20"
          />
        </SummarySection>

        <SummarySection number={2} title="Equipamiento de serie incluido">
          <ul className="text-xs text-on-surface-variant grid grid-cols-1 sm:grid-cols-2 gap-2 bg-surface-container-low p-3.5 rounded-lg">
            {getStandardEquipment(catalog, quote.line.id).map((item) => (
              <CheckListItem key={item}>{item}</CheckListItem>
            ))}
          </ul>
        </SummarySection>

        <SummarySection number={3} title="Adicionales con precio cotizado">
          {quote.pricedExtras.length === 0 ? (
            <EmptyNote>No se agregaron extras adicionales.</EmptyNote>
          ) : (
            <div className="space-y-2">
              {quote.pricedExtras.map((item) => (
                <PriceRow
                  key={item.extra.id}
                  label={describePricedExtra(item)}
                  value={formatUsd(item.subtotal)}
                  valueClassName="font-bold"
                  className={LINE_ITEM_CLASSES}
                />
              ))}
            </div>
          )}
        </SummarySection>

        <PendingItemsBox number={4} items={quote.pendingUpgrades} />

        <div className="pt-6 border-t-2 border-primary flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="font-label-caps text-xs text-on-surface-variant block uppercase tracking-wider">
              Total Estimado en Dólares (USD)
            </span>
            <p className="text-xs text-on-surface-variant mt-0.5">{total.note}</p>
          </div>
          <span className="font-headline-md text-3xl sm:text-4xl font-bold text-ink sm:text-right">
            {total.amount}
          </span>
        </div>

        <SummaryActions onSendWhatsApp={actions.sendWhatsApp} />
      </Card>
    </>
  );
}

function describePricedExtra({ extra, area }: PricedExtra): string {
  return area === undefined ? extra.title : `${extra.title} (${formatArea(area)} a ${formatUsd(extra.price)}/m²)`;
}
