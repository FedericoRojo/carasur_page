import type { ReactNode } from "react";

interface SummarySectionProps {
  number: number;
  title: string;
  children: ReactNode;
}

/** Bloque numerado del desglose del presupuesto. */
export function SummarySection({ number, title, children }: SummarySectionProps) {
  return (
    <section className="space-y-3">
      <h4 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">
        {number}. {title}
      </h4>
      {children}
    </section>
  );
}
