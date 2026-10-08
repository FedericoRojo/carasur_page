import { applyD1Migrations } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { beforeAll, vi } from "vitest";

// Los servicios obtienen los bindings con `getCloudflareBindings()` (OpenNext), que no existe
// dentro del pool de workerd: en tests se resuelven con el `env` real de Miniflare.
vi.mock("@/db/env", () => ({
  getCloudflareBindings: vi.fn(async () => env),
}));

beforeAll(async () => {
  await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
});
