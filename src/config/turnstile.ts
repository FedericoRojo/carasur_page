/**
 * Site key pública del widget de Cloudflare Turnstile ("CaraSurWidget"), autorizada para
 * `carasur-page.carasur-admin.workers.dev`. Fuera de producción se usa la clave de prueba
 * oficial de Cloudflare, que siempre aprueba y funciona en `localhost`.
 */
const PRODUCTION_SITE_KEY = "0x4AAAAAAFRpjyx1Wbm45NcX";
const TEST_SITE_KEY = "1x00000000000000000000AA";

export const TURNSTILE_SITE_KEY = process.env.NODE_ENV === "production" ? PRODUCTION_SITE_KEY : TEST_SITE_KEY;

/** Acciones del widget: el servidor rechaza un token emitido para otro formulario. */
export const TURNSTILE_ACTIONS = {
  contact: "contact",
  adminLogin: "admin-login",
} as const;
