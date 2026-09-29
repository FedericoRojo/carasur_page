import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

interface PriceRowProps {
  label: ReactNode;
  value: ReactNode;
  className?: string;
  valueClassName?: string;
}

/** Fila "concepto ↔ importe" usada en la barra lateral y en el resumen. */
export function PriceRow({ label, value, className, valueClassName = "font-semibold" }: PriceRowProps) {
  return (
    <div className={cn("flex justify-between items-center gap-4", className)}>
      <span>{label}</span>
      <span className={cn("text-ink text-right whitespace-nowrap", valueClassName)}>{value}</span>
    </div>
  );
}
