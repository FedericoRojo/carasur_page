import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

type ButtonVariant = "primary" | "outline" | "whatsapp";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-primary font-label-caps text-label-caps uppercase tracking-[0.15em] hover:bg-primary-hover",
  outline:
    "border border-outline text-on-surface-variant font-body-md text-sm font-medium hover:bg-surface-container",
  whatsapp:
    "bg-whatsapp text-surface-container-lowest font-label-caps text-label-caps uppercase tracking-[0.15em] hover:bg-whatsapp-hover",
};

/**
 * Efecto calado: el glifo se pinta con el color de la superficie que está detrás del naranja
 * (ver `text-knockout-*` en `globals.css`). Solo el `primary` va calado; el resto queda en color plano.
 */
const KNOCKOUT_CLASSES: Partial<Record<ButtonVariant, string>> = {
  primary: "text-knockout-card",
};

interface ButtonContentProps {
  variant?: ButtonVariant;
  /** Ícono al final del texto. */
  icon?: string;
  /** Ícono antes del texto. */
  leadingIcon?: string;
  /**
   * Elemento antes del texto, para íconos que no son de Material Symbols (ej. el de WhatsApp).
   * Va por prop y no en `children` para que el ícono y el texto sigan siendo hijos del flex
   * del botón: así `gap-2` los separa y `items-center` los alinea en la misma fila.
   */
  leading?: ReactNode;
}

type ButtonProps = ButtonContentProps & ButtonHTMLAttributes<HTMLButtonElement>;

/** Botón base. El padding y el ancho se definen con `className` según el contexto. */
export function Button({
  variant = "primary",
  icon,
  leadingIcon,
  leading,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={buttonClasses(variant, className)} {...props}>
      <ButtonContent variant={variant} icon={icon} leadingIcon={leadingIcon} leading={leading}>
        {children}
      </ButtonContent>
    </button>
  );
}

type ButtonLinkProps = ButtonContentProps & ComponentProps<typeof Link>;

/** Link de navegación con la apariencia de `Button` (sin anidar un `<button>` dentro de un `<a>`). */
export function ButtonLink({
  variant = "primary",
  icon,
  leadingIcon,
  leading,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={buttonClasses(variant, className)} {...props}>
      <ButtonContent variant={variant} icon={icon} leadingIcon={leadingIcon} leading={leading}>
        {children}
      </ButtonContent>
    </Link>
  );
}

function buttonClasses(variant: ButtonVariant, className?: string): string {
  return cn(
    "flex items-center justify-center gap-2 rounded transition-colors",
    "disabled:opacity-60 disabled:cursor-not-allowed",
    VARIANT_CLASSES[variant],
    className,
  );
}

function ButtonContent({
  variant = "primary",
  icon,
  leadingIcon,
  leading,
  children,
}: ButtonContentProps & { children: ReactNode }) {
  const knockout = KNOCKOUT_CLASSES[variant];

  return (
    <>
      {leading && <span className={knockout}>{leading}</span>}
      {leadingIcon && <Icon name={leadingIcon} className={cn("text-lg", knockout)} />}
      {/* El `span` es lo que se cala: el botón conserva su propio fondo naranja. */}
      <span className={knockout}>{children}</span>
      {icon && <Icon name={icon} className={cn("text-lg", knockout)} />}
    </>
  );
}
