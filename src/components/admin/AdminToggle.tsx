"use client";

import { cn } from "@/lib/cn";

interface AdminToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

export function AdminToggle({ checked, onChange, label }: AdminToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      data-state={checked ? "checked" : "unchecked"}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2 rounded-md text-sm text-on-surface-variant focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary focus-visible:ring-2 focus-visible:ring-primary/30"
    >
      <span className={cn("relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors", checked ? "bg-sage" : "bg-outline-variant")}>
        <span className={cn("absolute left-1 top-1 block h-4 w-4 rounded-full bg-white shadow-sm transition-transform", checked ? "translate-x-5" : "translate-x-0")} />
      </span>
      <span>{label}</span>
    </button>
  );
}
