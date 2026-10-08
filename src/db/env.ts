export interface CloudflareBindings {
  DB: D1Database;
  BUCKET?: R2Bucket;
  ADMIN_EMAIL: string;
  PUBLIC_R2_URL: string;
  /** Dominio del team de Cloudflare Access, ej. `carasur.cloudflareaccess.com`. */
  ACCESS_TEAM_DOMAIN: string;
  /** Application Audience (AUD) tag de la app de Access que protege /admin y /api/admin. */
  ACCESS_AUD: string;
}

export async function getCloudflareBindings(): Promise<CloudflareBindings | null> {
  try {
    const context = await getCloudflareContext({ async: true });
    const candidate = context.env as Partial<CloudflareBindings>;
    if (candidate.DB) return candidate as CloudflareBindings;
  } catch {
    // Sin runtime de Workers (p. ej. durante `next build`) no hay bindings; el llamador decide qué hacer.
  }
  return null;
}
import { getCloudflareContext } from "@opennextjs/cloudflare";
