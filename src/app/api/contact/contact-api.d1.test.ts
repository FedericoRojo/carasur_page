import { afterEach, describe, expect, it, vi } from "vitest";

import { POST as postContact } from "./route";

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const validContact = { fullName: "Ana Pérez", phone: "+54 9 11 5555-5555", email: "ana@example.com", comments: "" };

function contactRequest(body: Record<string, unknown>) {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ contact: validContact, state: null, turnstileToken: "token-de-prueba", ...body }),
  });
}

/** Simula siteverify; cualquier otro fetch (Resend) haría fallar el test. */
function mockTurnstile(result: { success: boolean; action?: string }) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    if (String(input) !== SITEVERIFY_URL) throw new Error(`fetch inesperado: ${String(input)}`);
    return Response.json(result);
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("POST /api/contact con Turnstile", () => {
  it("403 sin token, sin consultar a Cloudflare ni enviar el email", async () => {
    const fetchSpy = mockTurnstile({ success: true });
    const response = await postContact(contactRequest({ turnstileToken: undefined }));
    expect(response.status).toBe(403);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("403 si Turnstile rechaza el token o es de otro formulario, sin enviar el email", async () => {
    for (const result of [{ success: false }, { success: true, action: "admin-login" }]) {
      const fetchSpy = mockTurnstile(result);
      const response = await postContact(contactRequest({}));
      expect(response.status).toBe(403);
      expect(fetchSpy).toHaveBeenCalledTimes(1);
      vi.restoreAllMocks();
    }
  });

  it("los errores de validación se informan antes de gastar el token", async () => {
    const fetchSpy = mockTurnstile({ success: true });
    const response = await postContact(contactRequest({ contact: { ...validContact, email: "" } }));
    expect(response.status).toBe(422);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("con un token válido sigue procesando la consulta", async () => {
    mockTurnstile({ success: true, action: "contact" });
    // `state: null` frena justo después de Turnstile: prueba que la verificación pasó.
    const response = await postContact(contactRequest({}));
    expect(response.status).toBe(400);
    expect(((await response.json()) as { message: string }).message).toMatch(/configuración cotizada/);
  });
});
