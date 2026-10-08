import { drizzle } from "drizzle-orm/d1";

import { catalogSchema } from "./schema";

export type CatalogDatabase = ReturnType<typeof drizzle<typeof catalogSchema>>;

export function createCatalogDatabase(binding: D1Database): CatalogDatabase {
  return drizzle(binding, { schema: catalogSchema });
}
