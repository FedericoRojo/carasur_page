export interface CloudflareBindings {
  DB: D1Database;
  BUCKET?: R2Bucket;
  /** Email del único administrador del panel. */
  ADMIN_EMAIL: string;
  /** Contraseña del admin (secret del Worker; en local, `.dev.vars`). */
  ADMIN_PASSWORD: string;
  /** Clave para firmar la cookie de sesión del panel (secret del Worker; en local, `.dev.vars`). */
  SESSION_SECRET: string;
  PUBLIC_R2_URL: string;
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
