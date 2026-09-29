import type { ReactNode } from "react";

/** Texto en cursiva para listas vacías. */
export function EmptyNote({ children }: { children: ReactNode }) {
  return <p className="text-xs italic text-outline">{children}</p>;
}
