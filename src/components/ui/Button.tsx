import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

type ButtonVariant = "primary" | "outline";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-on-primary font-label-caps text-label-caps uppercase tracking-[0.15em] hover:bg-primary-hover",
  outline:
    "border border-outline text-on-surface-variant font-body-md text-sm font-medium hover:bg-surface-container",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  /** Ícono al final del texto. */
  icon?: string;
  /** Ícono antes del texto. */
  leadingIcon?: string;
}

/** Botón base. El padding y el ancho se definen con `className` según el contexto. */
export function Button({
  variant = "primary",
  icon,
  leadingIcon,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "flex items-center justify-center gap-2 rounded transition-colors",
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {leadingIcon && <Icon name={leadingIcon} className="text-lg" />}
      {children}
      {icon && <Icon name={icon} className="text-lg" />}
    </button>
  );
}
