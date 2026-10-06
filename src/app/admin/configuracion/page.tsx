import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Card } from "@/components/ui/Card";
import { getAdminCatalog } from "@/lib/admin/services";

export default function ConfiguracionPage() {
  const catalog = getAdminCatalog();
  return <div className="mx-auto max-w-3xl"><AdminPageHeader title="Configuración" description="Parámetros generales utilizados por el cotizador." /><Card className="space-y-5 p-6"><div><p className="text-xs font-bold uppercase tracking-wider text-outline">Línea predeterminada</p><p className="mt-1 font-semibold text-ink">{catalog.lines.find((line) => line.id === catalog.defaultLineId)?.name ?? catalog.defaultLineId}</p></div><div><p className="text-xs font-bold uppercase tracking-wider text-outline">Superficie mínima</p><p className="mt-1 font-semibold text-ink">{catalog.surfaceConfig.minValue} m²</p></div><div><p className="text-xs font-bold uppercase tracking-wider text-outline">Incremento</p><p className="mt-1 font-semibold text-ink">{catalog.surfaceConfig.increment} m²</p></div><p className="border-t border-outline-variant/60 pt-4 text-sm text-on-surface-variant">Estos valores son mock y quedarán editables cuando se incorpore persistencia.</p></Card></div>;
}
