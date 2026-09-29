import { cn } from "@/lib/cn";

interface IconProps {
  /** Nombre del ícono de Material Symbols (ej. "arrow_forward"). */
  name: string;
  className?: string;
}

export function Icon({ name, className }: IconProps) {
  return (
    <span className={cn("material-symbols-outlined", className)} aria-hidden="true">
      {name}
    </span>
  );
}
