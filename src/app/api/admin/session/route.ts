import { NextRequest, NextResponse } from "next/server";

import {
  adminErrorResponse,
  AdminAuthorizationError,
  clearAdminSessionCookie,
  createAdminSessionToken,
  readJsonBody,
  requireAdmin,
  setAdminSessionCookie,
  verifyAdminCredentials,
} from "@/auth/admin";
import { TURNSTILE_ACTIONS } from "@/config/turnstile";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { CatalogError } from "@/services/catalog-errors";

/** Estado de la sesión: 200 si la cookie es válida, 401 si no. */
export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    return NextResponse.json({ authenticated: true });
  } catch (error) {
    return adminErrorResponse(error, "No se pudo verificar la sesión.");
  }
}

/** Login del único admin: valida email + contraseña y emite la cookie de sesión. */
export async function POST(request: NextRequest) {
  try {
    const body = await readJsonBody(request);
    if (typeof body.email !== "string" || typeof body.password !== "string") {
      throw new CatalogError(400, "Ingresá email y contraseña.");
    }
    // Primero Turnstile: sin un token nuevo por intento, un script no puede probar contraseñas en masa.
    const turnstile = await verifyTurnstileToken(body.turnstileToken, request, TURNSTILE_ACTIONS.adminLogin);
    if (turnstile !== "ok") {
      throw new AdminAuthorizationError(403, "No pudimos verificar que no seas un robot. Intentá de nuevo.");
    }

    const email = await verifyAdminCredentials(body.email, body.password);
    if (!email) throw new AdminAuthorizationError(401, "El email o la contraseña no son correctos.");

    const response = NextResponse.json({ authenticated: true });
    setAdminSessionCookie(response, request, await createAdminSessionToken(email));
    return response;
  } catch (error) {
    return adminErrorResponse(error, "No se pudo iniciar sesión.");
  }
}

/** Logout: borra la cookie de sesión. */
export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  clearAdminSessionCookie(response);
  return response;
}
