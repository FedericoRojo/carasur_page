import "server-only";

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
/** Secret de prueba oficial de Cloudflare: aprueba cualquier token. Solo fuera de producción. */
const TEST_SECRET_KEY = "1x0000000000000000000000000000000AA";
/** Largo máximo de un token según la documentación de Turnstile. */
const MAX_TOKEN_LENGTH = 2048;

/**
 * - `ok`: el token es válido y fue emitido para esta acción.
 * - `invalid`: falta, es inválido, ya se usó o es de otro formulario. Culpa del cliente (403).
 * - `unavailable`: falta configurar el secret o Cloudflare no respondió. Problema nuestro (503).
 */
export type TurnstileResult = "ok" | "invalid" | "unavailable";

function getSecretKey(): string | null {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (secret) return secret;
  return process.env.NODE_ENV === "production" ? null : TEST_SECRET_KEY;
}

interface SiteverifyResponse {
  success?: boolean;
  action?: string;
  "error-codes"?: string[];
}

/**
 * Valida contra Cloudflare el token que generó el widget. Cada token sirve una sola vez:
 * si el request falla después, el formulario tiene que pedir uno nuevo.
 */
export async function verifyTurnstileToken(token: unknown, request: Request, action: string): Promise<TurnstileResult> {
  if (typeof token !== "string" || token.length === 0 || token.length > MAX_TOKEN_LENGTH) return "invalid";

  const secret = getSecretKey();
  if (!secret) {
    console.error("[turnstile] Falta TURNSTILE_SECRET_KEY: no se puede verificar el formulario.");
    return "unavailable";
  }

  const body = new FormData();
  body.set("secret", secret);
  body.set("response", token);
  const ip = request.headers.get("cf-connecting-ip");
  if (ip) body.set("remoteip", ip);

  try {
    const response = await fetch(SITEVERIFY_URL, { method: "POST", body });
    if (!response.ok) {
      console.error(`[turnstile] siteverify respondió ${response.status}.`);
      return "unavailable";
    }
    const data = (await response.json()) as SiteverifyResponse;
    if (!data.success) return "invalid";
    // Las claves de prueba no informan la acción; con las reales tiene que coincidir.
    if (data.action && data.action !== action) return "invalid";
    return "ok";
  } catch (error) {
    console.error("[turnstile] No se pudo contactar siteverify.", error);
    return "unavailable";
  }
}
