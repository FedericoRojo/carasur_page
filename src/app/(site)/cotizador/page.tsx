import type { Metadata } from "next";

import { Cotizador } from "@/components/cotizador/Cotizador";
import { getCotizadorCatalog } from "@/data/catalog";
import { LINE_PARAM } from "@/lib/cotizador/routes";

export const metadata: Metadata = {
  title: "Cotizá tu módulo",
  description: "Configurá y cotizá tu módulo Cara Sur: línea, superficie, terminaciones y extras.",
  // Sin el parámetro de línea (`?linea=…`): todas las variantes cuentan como la misma página.
  alternates: { canonical: "/cotizador" },
};

// Lee D1 en cada request: nunca se prerenderiza con datos del build.
export const dynamic = "force-dynamic";

export default async function CotizadorPage({ searchParams }: PageProps<"/cotizador">) {
  const catalog = await getCotizadorCatalog();
  const requested = (await searchParams)[LINE_PARAM];
  const initialLineId = catalog.lines.find((line) => line.slug === requested || line.id === requested)?.id;

  return <Cotizador key={initialLineId} catalog={catalog} initialLineId={initialLineId} />;
}
