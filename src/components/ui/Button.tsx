"use client";

import { useRouter, usePathname } from "next/navigation";
import { useCallback } from "react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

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

const KNOCKOUT_CLASSES: Partial<Record<ButtonVariant, string>> = {
  primary: "text-knockout-card",
};

interface ButtonContentProps {
  variant?: ButtonVariant;
  icon?: string;
  leadingIcon?: string;
  leading?: ReactNode;
}

interface BaseButtonProps {
  variant?: ButtonVariant;
  icon?: string;
  leadingIcon?: string;
  leading?: ReactNode;
  className?: string;
  children: ReactNode;
  type?: "button" | "submit" | "reset";
}

export function Button({
  variant = "primary",
  icon,
  leadingIcon,
  leading,
  className,
  children,
  type = "button",
  ...props
}: BaseButtonProps & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "type">) {
  return (
    <button type={type} className={buttonClasses(variant, className)} {...props}>
      <ButtonContent variant={variant} icon={icon} leadingIcon={leadingIcon} leading={leading}>
        {children}
      </ButtonContent>
    </button>
  );
}

interface ButtonLinkProps extends Omit<BaseButtonProps, "type">, Omit<ComponentProps<typeof Link>, "children" | "className"> {
  /** Si es un link ancla (ej. "#lineas"), usa scroll suave en la misma página */
  href: string;
}

/** Link de navegación con la apariencia de `Button`. Maneja scroll suave para anclas en la misma página. */
export function ButtonLink({
  variant = "primary",
  icon,
  leadingIcon,
  leading,
  className,
  children,
  href,
  ...props
}: ButtonLinkProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      const url = new URL(href, window.location.origin);
      const hash = url.hash;
      const targetPath = url.pathname;

      const scrollToElement = () => {
        const element = document.querySelector(hash);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      };

      // Si estamos en la misma página, solo scroll suave
      if ((pathname === targetPath || (targetPath === "/" && pathname === "/")) && hash) {
        e.preventDefault();
        scrollToElement();
        if (window.location.hash !== hash) {
          history.pushState(null, "", hash);
        }
      }
      // Si es otra página o no hay hash, deja que next/link navegue normal
    },
    [href, pathname, router]
  );

  return (
    <Link
      href={href}
      onClick={handleClick}
      className={buttonClasses(variant, className)}
      {...props}
    >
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
      <span className={knockout}>{children}</span>
      {icon && <Icon name={icon} className={cn("text-lg", knockout)} />}
    </>
  );
}