/// <reference types="@cloudflare/vitest-plugin/types" />
import type { D1Migration } from "@cloudflare/vitest-plugin";

import type { CloudflareBindings } from "@/db/env";

declare global {
  namespace Cloudflare {
    interface Env extends CloudflareBindings {
      TEST_MIGRATIONS: D1Migration[];
      /** La lee `src/lib/turnstile.ts` desde `process.env`; acá se tipa para los tests. */
      TURNSTILE_SECRET_KEY: string;
    }
  }
}
