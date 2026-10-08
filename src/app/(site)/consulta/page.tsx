import type { Metadata } from "next";

import { ConsultaForm } from "@/components/consulta/ConsultaForm";
import { getCotizadorCatalog } from "@/data/catalog";

export const metadata: Metadata = {
  title: "Enviar propuesta - Cara Sur Modular",
  description: "Dejanos tus datos y te enviamos la propuesta de la vivienda que configuraste.",
};

// Lee D1 en cada request: nunca se prerenderiza con datos del build.
export const dynamic = "force-dynamic";

export default async function ConsultaPage() {
  const catalog = await getCotizadorCatalog();
  return <ConsultaForm catalog={catalog} />;
}
