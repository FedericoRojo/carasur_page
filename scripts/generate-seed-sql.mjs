// Genera .wrangler/seed.sql desde src/data/seed.ts para `wrangler d1 execute --file`.
// Se corre con `node --experimental-strip-types` (ver los scripts db:seed:* de package.json).
import { mkdirSync, writeFileSync } from "node:fs";

import { buildSeedStatements } from "../src/db/seed-statements.ts";

function literal(value) {
  if (value === null) return "NULL";
  if (typeof value === "number") return String(value);
  return `'${value.replaceAll("'", "''")}'`;
}

const sql = buildSeedStatements()
  .map(({ sql: statement, params }) => {
    let index = 0;
    return statement.replace(/\?/g, () => literal(params[index++])) + ";";
  })
  .join("\n");

mkdirSync(".wrangler", { recursive: true });
writeFileSync(".wrangler/seed.sql", `${sql}\n`);
console.log(`Seed generado en .wrangler/seed.sql (${sql.split("\n").length} sentencias).`);
