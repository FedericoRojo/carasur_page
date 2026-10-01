import type { Metadata } from "next";

import { Cotizador } from "@/components/cotizador/Cotizador";
import { getCotizadorCatalog } from "@/data/catalog";
import { LINE_PARAM } from "@/lib/cotizador/routes";

export const metadata: Metadata = {
  title: "Cotizá tu módulo - Cara Sur Modular",
  description: "Configurá y cotizá tu módulo Cara Sur: línea, superficie, terminaciones y extras.",
};

export default async function CotizadorPage({ searchParams }: PageProps<"/cotizador">) {
  const catalog = await getCotizadorCatalog();
  const requested = (await searchParams)[LINE_PARAM];

  // Desde la landing se llega con `?linea=<id>`: si la línea existe, el cotizador arranca con
  // ella elegida. Un id desconocido se ignora y queda la línea por defecto.
  const initialLineId = catalog.lines.find((line) => line.id === requested)?.id;

  return <Cotizador key={initialLineId} catalog={catalog} initialLineId={initialLineId} />;
}
