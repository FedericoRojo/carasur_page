import type { ReactNode } from "react";

export function AdminPageHeader({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="font-headline-sm text-3xl font-semibold text-ink">{title}</h2>
        <p className="mt-2 max-w-2xl text-sm text-on-surface-variant">{description}</p>
      </div>
      {action}
    </div>
  );
}
