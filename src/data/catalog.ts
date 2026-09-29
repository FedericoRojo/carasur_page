import "server-only";

import type { Catalog } from "@/lib/cotizador/types";
import { seedCatalog } from "./seed";

/**
 * Único punto de acceso a los datos del cotizador.
 * Hoy devuelve los datos de ejemplo; al conectar la base de datos,
 * solo cambia la implementación de esta función.
 */
export async function getCotizadorCatalog(): Promise<Catalog> {
  return onlyActive(seedCatalog);
}

function onlyActive(catalog: Catalog): Catalog {
  const options = catalog.options.filter((option) => option.active);
  const optionIds = new Set(options.map((option) => option.id));
  const extras = catalog.extras.filter((extra) => extra.active);
  const extraIds = new Set(extras.map((extra) => extra.id));

  return {
    ...catalog,
    lines: catalog.lines.filter((line) => line.active),
    characteristics: catalog.characteristics.filter((characteristic) => characteristic.active),
    options,
    extras,
    lineCharacteristics: catalog.lineCharacteristics.filter((lc) => optionIds.has(lc.includedOptionId)),
    lineExtras: catalog.lineExtras.filter((le) => extraIds.has(le.extraId)),
  };
}
