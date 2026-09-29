import type { ReactNode } from "react";

import { Card } from "@/components/ui/Card";
import { CheckboxField } from "@/components/ui/CheckboxField";
import { Icon } from "@/components/ui/Icon";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { Tag } from "@/components/ui/Tag";
import { EXTRA_AREA } from "@/lib/cotizador/constants";
import { formatUsd } from "@/lib/cotizador/format";
import { getExtraSubtotal } from "@/lib/cotizador/pricing";
import type { Extra, ExtraSelection } from "@/lib/cotizador/types";

interface ExtraCardProps {
  extra: Extra;
  selection: ExtraSelection;
  /** Nombre de la línea si el extra ya viene incluido de serie en ella. */
  includedInLine?: string;
  onToggle: (checked: boolean) => void;
  onAreaChange: (area: number) => void;
}

export function ExtraCard({ extra, selection, includedInLine, onToggle, onAreaChange }: ExtraCardProps) {
  if (includedInLine) {
    return <IncludedExtraCard extra={extra} lineName={includedInLine} />;
  }

  const isPerSquareMeter = extra.priceType === "per_m2";
  const checkboxId = `extra-${extra.id}`;

  return (
    <Card className="p-6 space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <CheckboxField
          id={checkboxId}
          checked={selection.selected}
          onChange={onToggle}
          title={extra.title}
          description={extra.description}
          titleClassName="font-headline-sm text-base"
        />
        <PriceLabel label={isPerSquareMeter ? "Precio por m²" : "Inversión"}>
          {isPerSquareMeter ? `${formatUsd(extra.price)} / m²` : formatUsd(extra.price)}
        </PriceLabel>
      </div>

      {isPerSquareMeter && selection.selected && (
        <div className="pt-3 border-t border-outline-variant/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold text-ink" htmlFor={`${checkboxId}-area`}>
              Superficie:
            </label>
            <QuantityStepper
              id={`${checkboxId}-area`}
              value={selection.area}
              step={EXTRA_AREA.increment}
              min={EXTRA_AREA.min}
              onChange={onAreaChange}
            />
            <span className="text-xs text-on-surface-variant">m²</span>
          </div>
          <PriceLabel label="Subtotal">{formatUsd(getExtraSubtotal(extra, selection.area))}</PriceLabel>
        </div>
      )}
    </Card>
  );
}

function IncludedExtraCard({ extra, lineName }: { extra: Extra; lineName: string }) {
  return (
    <Card className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center flex-shrink-0 text-primary-strong">
          <Icon name="check" className="text-lg" />
        </div>
        <div>
          <h3 className="font-headline-sm text-base font-bold text-ink">{extra.title}</h3>
          <p className="text-xs text-on-surface-variant mt-0.5">{extra.description}</p>
        </div>
      </div>
      <Tag variant="included" className="flex-shrink-0">
        Ya incluido en Línea {lineName}
      </Tag>
    </Card>
  );
}

function PriceLabel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="sm:text-right flex-shrink-0">
      <span className="text-xs font-label-caps text-on-surface-variant block uppercase">{label}</span>
      <span className="font-bold text-ink text-base">{children}</span>
    </div>
  );
}
