import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Card } from "@/components/ui/Card";
import { getAdminExtras } from "@/lib/admin/services";

export default function ExtrasPage() {
  return <div className="mx-auto max-w-6xl"><AdminPageHeader title="Extras" description="Administrá los adicionales que se pueden sumar a una cotización." /><Card>{getAdminExtras().map((extra) => <div key={extra.id} className="flex flex-col gap-2 border-b border-outline-variant/40 px-5 py-4 last:border-0 sm:flex-row sm:items-center sm:justify-between"><div><h3 className="font-semibold text-ink">{extra.title}</h3><p className="mt-1 text-sm text-on-surface-variant">{extra.description}</p></div><p className="shrink-0 text-sm font-semibold text-primary-strong">USD {extra.price.toLocaleString("es-AR")} {extra.priceType === "per_m2" ? "/ m²" : ""}</p></div>)}</Card></div>;
}
