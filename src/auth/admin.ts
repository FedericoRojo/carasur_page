import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { createRemoteJWKSet, jwtVerify } from "jose";

import { getCloudflareBindings } from "@/db/env";
import { CatalogError } from "@/services/catalog-errors";
import { UploadError } from "@/storage/uploads";

export class AdminAuthorizationError extends Error {
  constructor(public readonly status: 401 | 403, message: string) {
    super(message);
  }
}

const jwksByDomain = new Map<string, ReturnType<typeof createRemoteJWKSet>>();

function jwksFor(teamDomain: string) {
  let jwks = jwksByDomain.get(teamDomain);
  if (!jwks) {
    jwks = createRemoteJWKSet(new URL(`https://${teamDomain}/cdn-cgi/access/certs`));
    jwksByDomain.set(teamDomain, jwks);
  }
  return jwks;
}

/** Bypass explícito solo para desarrollo local; nunca se activa con NODE_ENV=production. */
function isDevBypassEnabled(): boolean {
  return process.env.NODE_ENV !== "production" && process.env.ADMIN_AUTH_DISABLED === "true";
}

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Defensa CSRF: Access inyecta el JWT a partir de su cookie, así que un sitio ajeno podría disparar
 * una mutación con la sesión del admin. Los navegadores siempre mandan `Origin` en requests que
 * mutan; si viene y no es el de esta app, se rechaza. Sin `Origin` (curl, tests) sigue valiendo el JWT.
 */
function assertSameOrigin(request: NextRequest): void {
  if (SAFE_METHODS.has(request.method)) return;
  const origin = request.headers.get("origin");
  if (origin !== null && origin !== new URL(request.url).origin) {
    throw new AdminAuthorizationError(403, "El origen de la petición no está permitido.");
  }
}

/**
 * Cloudflare Access protege /admin y /api/admin, pero la app vuelve a verificar:
 * firma del JWT (JWKS del team), audience, issuer, expiración y allowlist del único admin.
 * Falla cerrada: cualquier configuración faltante rechaza el request.
 */
export async function requireAdmin(request: NextRequest): Promise<void> {
  if (isDevBypassEnabled()) return;
  assertSameOrigin(request);

  const token = request.headers.get("cf-access-jwt-assertion");
  if (!token) throw new AdminAuthorizationError(401, "Se requiere autenticación de administrador.");

  const bindings = await getCloudflareBindings();
  const teamDomain = bindings?.ACCESS_TEAM_DOMAIN?.trim();
  const audience = bindings?.ACCESS_AUD?.trim();
  const adminEmails = (bindings?.ADMIN_EMAIL ?? "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  if (!teamDomain || !audience || adminEmails.length === 0) {
    throw new AdminAuthorizationError(403, "La autorización de administrador no está configurada.");
  }

  let email: unknown;
  try {
    const { payload } = await jwtVerify(token, jwksFor(teamDomain), {
      issuer: `https://${teamDomain}`,
      audience,
    });
    email = payload.email;
  } catch (error) {
    console.error("Access JWT rechazado:", error instanceof Error ? `${error.name}: ${error.message}` : error);
    throw new AdminAuthorizationError(401, "La sesión de administrador no es válida.");
  }

  if (typeof email !== "string" || !adminEmails.includes(email.trim().toLowerCase())) {
    throw new AdminAuthorizationError(403, "La cuenta no está autorizada.");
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
