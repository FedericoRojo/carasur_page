import type { ReactNode } from "react";

import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

interface InfoCalloutProps {
  icon?: string;
  className?: string;
  children: ReactNode;
}

/** Aviso informativo con ícono sobre fondo gris claro. */
export function InfoCallout({ icon = "info", className, children }: InfoCalloutProps) {
  return (
    <div className={cn("p-4 bg-surface-container-low rounded-lg flex items-start gap-3 text-on-surface-variant", className)}>
      <Icon name={icon} className="text-primary-strong text-xl flex-shrink-0" />
      <span>{children}</span>
    </div>
  );
}
