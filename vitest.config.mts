import { fileURLToPath } from "node:url";
import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

const src = fileURLToPath(new URL("./src", import.meta.url));

/*
 * Dos proyectos:
 * - `unit`: lógica pura (pricing, validaciones, sesión) en Node.
 * - `workers`: tests `*.d1.test.ts` que corren dentro de workerd con D1 y R2 locales (Miniflare),
 *   con las migraciones reales de `src/db/migrations` aplicadas.
 */
export default defineConfig(async () => {
  const migrations = await readD1Migrations(fileURLToPath(new URL("./src/db/migrations", import.meta.url)));

  return {
    test: {
      projects: [
        {
          resolve: { alias: { "@": src } },
          test: {
            name: "unit",
            include: ["src/**/*.test.ts"],
            exclude: ["src/**/*.d1.test.ts"],
          },
        },
        {
          resolve: {
            alias: [
              { find: "server-only", replacement: `${src}/test/server-only.ts` },
              { find: /^@\//, replacement: `${src}/` },
            ],
          },
          plugins: [
            cloudflareTest({
              wrangler: { configPath: "./wrangler.toml" },
              miniflare: {
                bindings: {
                  TEST_MIGRATIONS: migrations,
                  ADMIN_EMAIL: "admin@carasur.test",
                  ADMIN_PASSWORD: "test-password",
                  SESSION_SECRET: "test-session-secret-0123456789abcdef",
                  TURNSTILE_SECRET_KEY: "test-turnstile-secret",
                  PUBLIC_R2_URL: "https://assets.carasur.test",
                },
              },
            }),
          ],
          test: {
            name: "workers",
            include: ["src/**/*.d1.test.ts"],
            setupFiles: ["./src/test/setup.ts"],
          },
        },
      ],
    },
  };
});
