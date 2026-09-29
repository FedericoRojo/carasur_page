import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

/** Superficie blanca con borde fino y esquinas redondeadas. El padding se pasa por `className`. */
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("bg-surface-container-lowest border border-outline-variant/60 rounded-xl", className)}
      {...props}
    />
  );
}
