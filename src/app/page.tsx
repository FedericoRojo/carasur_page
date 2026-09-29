import { Cotizador } from "@/components/cotizador/Cotizador";
import { getCotizadorCatalog } from "@/data/catalog";

export default async function CotizadorPage() {
  const catalog = await getCotizadorCatalog();
  return <Cotizador catalog={catalog} />;
}
