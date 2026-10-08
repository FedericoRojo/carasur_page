import { getCloudflareBindings } from "./env";
import { buildSeedStatements } from "./seed-statements";

/** Carga el seed inicial en D1. Idempotente: no pisa datos existentes. */
export async function seedCatalogDatabase(): Promise<void> {
  const bindings = await getCloudflareBindings();
  if (!bindings) throw new Error("No hay un binding DB disponible para ejecutar el seed.");

  await bindings.DB.batch(buildSeedStatements().map(({ sql, params }) => bindings.DB.prepare(sql).bind(...params)));
}
