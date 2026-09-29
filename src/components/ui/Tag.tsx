import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

type TagVariant = "pending" | "included" | "subtle";

const VARIANT_CLASSES: Record<TagVariant, string> = {
  /** Ítems sin precio, a presupuestar en el anteproyecto. */
  pending: "bg-secondary-container/40 text-secondary px-3 py-1 text-xs font-bold",
  included: "bg-primary-container text-on-primary-container px-3 py-1.5 text-xs font-bold uppercase tracking-wider",
  subtle: "bg-outline-variant/40 px-2 py-0.5 text-[10px] font-semibold text-ink",
};

interface TagProps {
  variant: TagVariant;
  className?: string;
  children: ReactNode;
}

export function Tag({ variant, className, children }: TagProps) {
  return <span className={cn("inline-block rounded", VARIANT_CLASSES[variant], className)}>{children}</span>;
}
