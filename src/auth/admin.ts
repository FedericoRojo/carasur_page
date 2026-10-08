import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { jwtVerify, SignJWT } from "jose";

import { getCloudflareBindings } from "@/db/env";
import { CatalogError } from "@/services/catalog-errors";
import { UploadError } from "@/storage/uploads";

export class AdminAuthorizationError extends Error {
  constructor(public readonly status: 401 | 403, message: string) {
    super(message);
  }
}

export const ADMIN_SESSION_COOKIE = "carasur_admin";
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 días, en segundos
const SESSION_ALG = "HS256";

interface AdminAuthConfig {
  email: string;
  password: string;
  secret: Uint8Array;
}

/** Falla cerrada: si falta el email, la contraseña o el secreto de sesión, no hay login posible. */
async function getAdminAuthConfig(): Promise<AdminAuthConfig> {
  const bindings = await getCloudflareBindings();
  const email = bindings?.ADMIN_EMAIL?.trim().toLowerCase();
  const password = bindings?.ADMIN_PASSWORD;
  const secret = bindings?.SESSION_SECRET;
  if (!email || !password || !secret) {
    throw new AdminAuthorizationError(403, "La autorización de administrador no está configurada.");
  }
  return { email, password, secret: new TextEncoder().encode(secret) };
}

/** Compara en tiempo constante: HMAC de ambos valores con una clave efímera y comparación byte a byte. */
async function timingSafeEqual(a: string, b: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.generateKey({ name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const [macA, macB] = await Promise.all([
    crypto.subtle.sign("HMAC", key, encoder.encode(a)),
    crypto.subtle.sign("HMAC", key, encoder.encode(b)),
  ]);
  const bytesA = new Uint8Array(macA);
  const bytesB = new Uint8Array(macB);
  let diff = 0;
  for (let i = 0; i < bytesA.length; i++) diff |= bytesA[i] ^ bytesB[i];
  return diff === 0;
}

/** Valida las credenciales del único admin. Devuelve el email normalizado si son correctas. */
export async function verifyAdminCredentials(email: string, password: string): Promise<string | null> {
  const config = await getAdminAuthConfig();
  const normalized = email.trim().toLowerCase();
  const [emailOk, passwordOk] = await Promise.all([
    timingSafeEqual(normalized, config.email),
    timingSafeEqual(password, config.password),
  ]);
  return emailOk && passwordOk ? config.email : null;
}

export async function createAdminSessionToken(email: string): Promise<string> {
  const { secret } = await getAdminAuthConfig();
  return new SignJWT({})
    .setProtectedHeader({ alg: SESSION_ALG })
    .setSubject(email)
    .setIssuedAt()
    .setExpirationTime(`${ADMIN_SESSION_MAX_AGE}s`)
    .sign(secret);
}

export function setAdminSessionCookie(response: NextResponse, request: NextRequest, token: string): void {
  response.cookies.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: new URL(request.url).protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE,
  });
}

export function clearAdminSessionCookie(response: NextResponse): void {
  response.cookies.set(ADMIN_SESSION_COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
}

/** Bypass explícito solo para desarrollo local; nunca se activa con NODE_ENV=production. */
function isDevBypassEnabled(): boolean {
  return process.env.NODE_ENV !== "production" && process.env.ADMIN_AUTH_DISABLED === "true";
}

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Defensa CSRF: la sesión viaja en una cookie, así que un sitio ajeno podría disparar una mutación
 * con la sesión del admin. Los navegadores siempre mandan `Origin` en requests que mutan; si viene
 * y no es el de esta app, se rechaza. Sin `Origin` (curl, tests) sigue valiendo la cookie.
 */
function assertSameOrigin(request: NextRequest): void {
  if (SAFE_METHODS.has(request.method)) return;
  const origin = request.headers.get("origin");
  if (origin !== null && origin !== new URL(request.url).origin) {
    throw new AdminAuthorizationError(403, "El origen de la petición no está permitido.");
  }
}

/**
 * Verifica la cookie de sesión del panel: firma HS256 con `SESSION_SECRET`, expiración y que el
 * `sub` sea el email del único admin. Falla cerrada: cualquier configuración faltante rechaza el request.
 */
export async function requireAdmin(request: NextRequest): Promise<void> {
  if (isDevBypassEnabled()) return;
  assertSameOrigin(request);

  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) throw new AdminAuthorizationError(401, "Se requiere autenticación de administrador.");

  const config = await getAdminAuthConfig();

  let subject: unknown;
  try {
    const { payload } = await jwtVerify(token, config.secret, { algorithms: [SESSION_ALG] });
    subject = payload.sub;
  } catch {
    throw new AdminAuthorizationError(401, "La sesión de administrador no es válida.");
  }

  if (typeof subject !== "string" || subject.trim().toLowerCase() !== config.email) {
    throw new AdminAuthorizationError(401, "La sesión de administrador no es válida.");
  }
}

/** Respuesta JSON uniforme para los route handlers admin. */
export function adminErrorResponse(error: unknown, fallback: string): NextResponse {
  if (error instanceof AdminAuthorizationError || error instanceof CatalogError || error instanceof UploadError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  return NextResponse.json({ error: fallback }, { status: 500 });
}

export async function readJsonBody(request: NextRequest): Promise<Record<string, unknown>> {
  // Exigir application/json fuerza el preflight CORS en requests cross-site (un `text/plain` no lo dispara).
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    throw new CatalogError(415, "El cuerpo debe enviarse como application/json.");
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new CatalogError(400, "El cuerpo de la petición debe ser JSON válido.");
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new CatalogError(400, "El cuerpo de la petición debe ser un objeto JSON.");
  }
  return body as Record<string, unknown>;
}

/** Cuerpo del PATCH de activación: exactamente `{ "active": boolean }`. */
export async function readActiveBody(request: NextRequest): Promise<boolean> {
  const body = await readJsonBody(request);
  const keys = Object.keys(body);
  if (keys.length !== 1 || keys[0] !== "active" || typeof body.active !== "boolean") {
    throw new CatalogError(400, "El cuerpo debe ser { \"active\": boolean }.");
  }
  return body.active;
}
