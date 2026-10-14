import { env } from "cloudflare:workers";
import { SignJWT } from "jose";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ADMIN_SESSION_COOKIE } from "@/auth/admin";
import { seedCatalog } from "@/data/seed";
import { emptyBucket, resetCatalog, seedGalleryFixtures } from "@/test/db";

import { GET as getCatalog } from "./catalog/route";
import { POST as postCharacteristic } from "./characteristics/route";
import { PATCH as patchCharacteristic, PUT as putCharacteristic } from "./characteristics/[id]/route";
import { POST as postExtra } from "./extras/route";
import { PATCH as patchExtra, PUT as putExtra } from "./extras/[id]/route";
import { GET as getGallery, POST as postGallery } from "./gallery/route";
import { DELETE as deleteGallery, PATCH as patchGallery, PUT as putGallery } from "./gallery/[id]/route";
import { PUT as putGalleryOrder } from "./gallery/order/route";
import { POST as postLine } from "./lines/route";
import { PATCH as patchLine, PUT as putLine } from "./lines/[id]/route";
import { PUT as putRelations } from "./lines/[id]/relations/route";
import { POST as postOption } from "./options/route";
import { PATCH as patchOption, PUT as putOption } from "./options/[id]/route";
import { PUT as putSettings } from "./settings/route";
import { DELETE as logout, GET as getSession, POST as login } from "./session/route";
import { POST as postUpload } from "./uploads/route";

const encoder = new TextEncoder();

async function token(overrides: { email?: string; expiresIn?: string; secret?: string } = {}) {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(overrides.email ?? env.ADMIN_EMAIL)
    .setIssuedAt()
    .setExpirationTime(overrides.expiresIn ?? "5m")
    .sign(encoder.encode(overrides.secret ?? env.SESSION_SECRET));
}

async function sessionCookie(jwt?: string) {
  return `${ADMIN_SESSION_COOKIE}=${jwt ?? (await token())}`;
}

async function request(method: string, body?: unknown, jwt?: string | null, extraHeaders: Record<string, string> = {}) {
  const headers = new Headers({ "content-type": "application/json", ...extraHeaders });
  const value = jwt === undefined ? await token() : jwt;
  if (value) headers.set("cookie", await sessionCookie(value));
  return new NextRequest("http://localhost/api/admin/test", {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

const params = (id: string) => ({ params: Promise.resolve({ id }) });

beforeEach(async () => {
  await resetCatalog();
  await seedGalleryFixtures();
  await emptyBucket();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("autenticación y autorización", () => {
  it("401 sin cookie de sesión", async () => {
    expect((await getCatalog(await request("GET", undefined, null))).status).toBe(401);
  });

  it("401 con firma de otro secreto, sesión vencida o token inválido", async () => {
    for (const jwt of [
      await token({ secret: "otro-secreto-cualquiera-0123456789" }),
      await token({ expiresIn: "-1m" }),
      "no.es.un.jwt",
    ]) {
      expect((await getCatalog(await request("GET", undefined, jwt))).status).toBe(401);
    }
  });

  it("no acepta el token de sesión en otros headers", async () => {
    const headers = new Headers({ authorization: `Bearer ${await token()}`, "cf-access-jwt-assertion": await token() });
    const response = await getCatalog(new NextRequest("http://localhost/api/admin/catalog", { headers }));
    expect(response.status).toBe(401);
  });

  it("401 si la sesión es de otro email", async () => {
    const response = await getCatalog(await request("GET", undefined, await token({ email: "intruso@example.com" })));
    expect(response.status).toBe(401);
  });

  it("acepta el email del admin sin distinguir mayúsculas", async () => {
    const response = await getCatalog(await request("GET", undefined, await token({ email: env.ADMIN_EMAIL.toUpperCase() })));
    expect(response.status).toBe(200);
    const catalog = (await response.json()) as { lines: unknown[] };
    expect(catalog.lines).toHaveLength(seedCatalog.lines.length);
  });

  it("el bypass de desarrollo solo funciona fuera de producción y con el flag explícito", async () => {
    vi.stubEnv("ADMIN_AUTH_DISABLED", "true");
    vi.stubEnv("NODE_ENV", "development");
    expect((await getCatalog(await request("GET", undefined, null))).status).toBe(200);

    vi.stubEnv("NODE_ENV", "production");
    expect((await getCatalog(await request("GET", undefined, null))).status).toBe(401);

    vi.stubEnv("ADMIN_AUTH_DISABLED", "false");
    vi.stubEnv("NODE_ENV", "development");
    expect((await getCatalog(await request("GET", undefined, null))).status).toBe(401);
  });

  it("todas las rutas que mutan responden 401 sin sesión y no modifican la base", async () => {
    const calls: Array<Promise<Response>> = [];
    const anon = async (method: string, body: unknown = {}) => request(method, body, null);
    calls.push(postLine(await anon("POST")));
    calls.push(putLine(await anon("PUT"), params("x")));
    calls.push(patchLine(await anon("PATCH", { active: false }), params(seedCatalog.lines[1].id)));
    calls.push(putRelations(await anon("PUT"), params(seedCatalog.defaultLineId)));
    calls.push(postCharacteristic(await anon("POST")));
    calls.push(putCharacteristic(await anon("PUT"), params("x")));
    calls.push(patchCharacteristic(await anon("PATCH", { active: false }), params(seedCatalog.characteristics[0].id)));
    calls.push(postOption(await anon("POST")));
    calls.push(putOption(await anon("PUT"), params("x")));
    calls.push(patchOption(await anon("PATCH", { active: false }), params(seedCatalog.options[0].id)));
    calls.push(postExtra(await anon("POST")));
    calls.push(putExtra(await anon("PUT"), params("x")));
    calls.push(patchExtra(await anon("PATCH", { active: false }), params(seedCatalog.extras[0].id)));
    calls.push(putSettings(await anon("PUT")));
    calls.push(postUpload(await anon("POST")));
    calls.push(postGallery(await anon("POST", { kind: "obra" })));
    calls.push(putGallery(await anon("PUT"), params("plano-refugio")));
    calls.push(patchGallery(await anon("PATCH", { active: false }), params("plano-refugio")));
    calls.push(deleteGallery(await anon("DELETE"), params("plano-refugio")));
    calls.push(putGalleryOrder(await anon("PUT", { kind: "plano", ids: [] })));

    for (const response of await Promise.all(calls)) expect(response.status).toBe(401);
    expect((await env.DB.prepare("SELECT active FROM gallery_items WHERE id = 'plano-refugio'").first<{ active: number }>())!.active).toBe(1);

    const inactive = await env.DB.prepare(
      "SELECT (SELECT COUNT(*) FROM lines WHERE active = 0) + (SELECT COUNT(*) FROM characteristics WHERE active = 0) + (SELECT COUNT(*) FROM feature_options WHERE active = 0) + (SELECT COUNT(*) FROM extras WHERE active = 0) AS n",
    ).first<{ n: number }>();
    const seededInactive =
      seedCatalog.lines.filter((x) => !x.active).length +
      seedCatalog.characteristics.filter((x) => !x.active).length +
      seedCatalog.options.filter((x) => !x.active).length +
      seedCatalog.extras.filter((x) => !x.active).length;
    expect(inactive!.n).toBe(seededInactive);
  });
});

describe("login y logout (/api/admin/session)", () => {
  const loginRequest = (body: Record<string, unknown>) =>
    new NextRequest("http://localhost/api/admin/session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ turnstileToken: "token-de-prueba", ...body }),
    });

  /** Simula la respuesta de siteverify de Cloudflare Turnstile. */
  const mockTurnstile = (result: { success: boolean; action?: string }) =>
    vi.spyOn(globalThis, "fetch").mockImplementation(async () => Response.json(result));

  beforeEach(() => {
    mockTurnstile({ success: true, action: "admin-login" });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("con credenciales correctas emite una cookie HttpOnly que habilita la API", async () => {
    const response = await login(loginRequest({ email: ` ${env.ADMIN_EMAIL.toUpperCase()} `, password: env.ADMIN_PASSWORD }));
    expect(response.status).toBe(200);
    const cookie = response.cookies.get(ADMIN_SESSION_COOKIE);
    expect(cookie?.value).toBeTruthy();
    expect(response.headers.get("set-cookie")).toMatch(/HttpOnly/i);

    const headers = { cookie: `${ADMIN_SESSION_COOKIE}=${cookie!.value}` };
    expect((await getSession(new NextRequest("http://localhost/api/admin/session", { headers }))).status).toBe(200);
    expect((await getCatalog(new NextRequest("http://localhost/api/admin/catalog", { headers }))).status).toBe(200);
  });

  it("401 sin cookie con contraseña o email incorrectos", async () => {
    for (const body of [
      { email: env.ADMIN_EMAIL, password: "incorrecta" },
      { email: "otro@example.com", password: env.ADMIN_PASSWORD },
    ]) {
      const response = await login(loginRequest(body));
      expect(response.status).toBe(401);
      expect(response.cookies.get(ADMIN_SESSION_COOKIE)).toBeUndefined();
    }
  });

  it("400 si faltan campos", async () => {
    expect((await login(loginRequest({ email: env.ADMIN_EMAIL }))).status).toBe(400);
  });

  it("valida el token contra siteverify con el secret del Worker", async () => {
    const fetchSpy = mockTurnstile({ success: true, action: "admin-login" });
    await login(loginRequest({ email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD }));
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(String(url)).toBe("https://challenges.cloudflare.com/turnstile/v0/siteverify");
    const sent = init!.body as FormData;
    expect(sent.get("secret")).toBe(env.TURNSTILE_SECRET_KEY);
    expect(sent.get("response")).toBe("token-de-prueba");
  });

  it("403 sin cookie aunque las credenciales sean correctas si Turnstile no aprueba", async () => {
    const credentials = { email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD };
    for (const result of [{ success: false }, { success: true, action: "contact" }]) {
      mockTurnstile(result);
      const response = await login(loginRequest(credentials));
      expect(response.status).toBe(403);
      expect(response.cookies.get(ADMIN_SESSION_COOKIE)).toBeUndefined();
    }
  });

  it("403 sin token de Turnstile y sin consultar a Cloudflare", async () => {
    const fetchSpy = mockTurnstile({ success: true });
    const response = await login(loginRequest({ email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD, turnstileToken: undefined }));
    expect(response.status).toBe(403);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("GET responde 401 sin sesión y el logout borra la cookie", async () => {
    expect((await getSession(new NextRequest("http://localhost/api/admin/session"))).status).toBe(401);
    const response = await logout();
    expect(response.headers.get("set-cookie")).toMatch(new RegExp(`${ADMIN_SESSION_COOKIE}=;.*Max-Age=0`, "i"));
  });
});

describe("protección CSRF", () => {
  const id = () => seedCatalog.characteristics[0].id;

  it("rechaza con 403 las mutaciones cuyo Origin no es el de la app, sin modificar nada", async () => {
    const response = await patchCharacteristic(
      await request("PATCH", { active: false }, undefined, { origin: "https://evil.example" }),
      params(id()),
    );
    expect(response.status).toBe(403);
    const row = await env.DB.prepare("SELECT active FROM characteristics WHERE id = ?").bind(id()).first<{ active: number }>();
    expect(row!.active).toBe(1);
  });

  it("acepta el mismo origen y las peticiones sin Origin", async () => {
    const same = await patchCharacteristic(
      await request("PATCH", { active: true }, undefined, { origin: "http://localhost" }),
      params(id()),
    );
    expect(same.status).toBe(200);
    expect((await patchCharacteristic(await request("PATCH", { active: true }), params(id()))).status).toBe(200);
  });

  it("no restringe por Origin las lecturas (GET)", async () => {
    const response = await getCatalog(await request("GET", undefined, undefined, { origin: "https://evil.example" }));
    expect(response.status).toBe(200);
  });

  it("rechaza con 415 cuerpos que no son application/json (text/plain evita el preflight)", async () => {
    const forged = new NextRequest("http://localhost/api/admin/x", {
      method: "PATCH",
      headers: { "content-type": "text/plain", cookie: await sessionCookie() },
      body: JSON.stringify({ active: false }),
    });
    expect((await patchCharacteristic(forged, params(id()))).status).toBe(415);
  });

  it("el upload multipart también valida el Origin", async () => {
    const form = new FormData();
    form.set("file", new File([new Uint8Array([1])], "a.png", { type: "image/png" }));
    const response = await postUpload(
      new NextRequest("http://localhost/api/admin/uploads", {
        method: "POST",
        headers: { origin: "https://evil.example", cookie: await sessionCookie() },
        body: form,
      }),
    );
    expect(response.status).toBe(403);
    expect((await env.BUCKET!.list()).objects).toHaveLength(0);
  });
});

describe("PATCH /:id con { active } (REST)", () => {
  it("activa y desactiva cada recurso y devuelve la entidad actualizada", async () => {
    const characteristic = seedCatalog.characteristics[0];
    const response = await patchCharacteristic(await request("PATCH", { active: false }), params(characteristic.id));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ id: characteristic.id, active: false });

    const option = seedCatalog.options[0];
    expect(await (await patchOption(await request("PATCH", { active: false }), params(option.id))).json()).toMatchObject({
      id: option.id,
      active: false,
    });

    const extra = seedCatalog.extras[0];
    expect(await (await patchExtra(await request("PATCH", { active: false }), params(extra.id))).json()).toMatchObject({
      id: extra.id,
      active: false,
    });

    const line = seedCatalog.lines.find((l) => l.id !== seedCatalog.defaultLineId)!;
    expect(await (await patchLine(await request("PATCH", { active: false }), params(line.id))).json()).toMatchObject({
      id: line.id,
      active: false,
    });
    expect(await (await patchLine(await request("PATCH", { active: true }), params(line.id))).json()).toMatchObject({
      active: true,
    });
  });

  it("400 si active no es booleano, falta, o el cuerpo trae otros campos", async () => {
    const id = seedCatalog.characteristics[0].id;
    for (const body of [{ active: "false" }, {}, { active: true, title: "x" }, [true], "texto"]) {
      const response = await patchCharacteristic(await request("PATCH", body), params(id));
      expect(response.status).toBe(400);
    }
  });

  it("400 con JSON inválido y 404 con id inexistente", async () => {
    const bad = new NextRequest("http://localhost/api/admin/x", {
      method: "PATCH",
      headers: { "content-type": "application/json", cookie: await sessionCookie() },
      body: "{not json",
    });
    expect((await patchCharacteristic(bad, params("x"))).status).toBe(400);
    expect((await patchCharacteristic(await request("PATCH", { active: true }), params("nope"))).status).toBe(404);
  });

  it("409 al desactivar la línea predeterminada", async () => {
    const response = await patchLine(await request("PATCH", { active: false }), params(seedCatalog.defaultLineId));
    expect(response.status).toBe(409);
  });

  it("las rutas /active del diseño anterior ya no existen", async () => {
    const modules = import.meta.glob("./**/active/route.ts");
    expect(Object.keys(modules)).toEqual([]);
  });
});

describe("CRUD vía API", () => {
  it("crea con 201, edita con PUT y reporta errores de validación como 400", async () => {
    const created = await postCharacteristic(await request("POST", { title: "Nueva", description: "d", active: true }));
    expect(created.status).toBe(201);
    const { id } = (await created.json()) as { id: string };

    const updated = await putCharacteristic(await request("PUT", { title: "Editada", description: "d", active: true }), params(id));
    expect(await updated.json()).toMatchObject({ id, title: "Editada" });

    const invalid = await postCharacteristic(await request("POST", { title: "", description: "d", active: true }));
    expect(invalid.status).toBe(400);
  });

  it("createOption con característica inexistente responde 400 con mensaje claro", async () => {
    const response = await postOption(
      await request("POST", { characteristicId: "nope", title: "t", description: "d", active: true }),
    );
    expect(response.status).toBe(400);
    expect(((await response.json()) as { error: string }).error).toMatch(/característica indicada no existe/);
  });

  it("PUT de opción con otro characteristicId responde 400", async () => {
    const option = seedCatalog.options[0];
    const other = seedCatalog.characteristics.find((c) => c.id !== option.characteristicId)!;
    const response = await putOption(
      await request("PUT", { characteristicId: other.id, title: option.title, description: option.description, active: true }),
      params(option.id),
    );
    expect(response.status).toBe(400);
  });

  it("PUT de relaciones y de configuración", async () => {
    const lineId = seedCatalog.defaultLineId;
    const relations = await putRelations(await request("PUT", { featureRelations: [], extraRelations: [] }), params(lineId));
    expect(relations.status).toBe(200);

    const settings = await putSettings(await request("PUT", { minValue: 35 }));
    expect(await settings.json()).toMatchObject({ minValue: 35 });
    expect((await putSettings(await request("PUT", { minValue: -1 }))).status).toBe(400);
  });
});

describe("galerías vía API", () => {
  it("lista por tipo, crea, oculta, reordena y borra", async () => {
    const galleryRequest = async (method: string, body?: unknown, query = "") =>
      new NextRequest(`http://localhost/api/admin/gallery${query}`, {
        method,
        headers: { "content-type": "application/json", cookie: await sessionCookie() },
        body: body === undefined ? undefined : JSON.stringify(body),
      });

    expect((await getGallery(await galleryRequest("GET", undefined, "?kind=otra"))).status).toBe(400);
    const listed = (await (await getGallery(await galleryRequest("GET", undefined, "?kind=plano"))).json()) as Array<{ id: string }>;
    expect(listed.length).toBeGreaterThan(1);

    const key = "catalog/00000000-0000-4000-8000-0000000000aa.png";
    await env.BUCKET!.put(key, new Uint8Array([1]));
    const created = await postGallery(await galleryRequest("POST", { kind: "obra", photoKey: key, active: true }));
    expect(created.status).toBe(201);
    const { id } = (await created.json()) as { id: string };

    expect(await (await patchGallery(await request("PATCH", { active: false }), params(id))).json()).toMatchObject({ active: false });
    expect((await putGallery(await request("PUT", { title: "Editada", active: true }), params(id))).status).toBe(200);

    const reversed = listed.map((item) => item.id).reverse();
    expect((await putGalleryOrder(await request("PUT", { kind: "plano", ids: reversed }))).status).toBe(200);

    expect((await deleteGallery(await request("DELETE"), params(id))).status).toBe(204);
    expect((await deleteGallery(await request("DELETE"), params(id))).status).toBe(404);
    expect((await env.BUCKET!.list()).objects).toHaveLength(0);
  });
});

describe("POST /api/admin/uploads", () => {
  function uploadRequest(file: File | null, jwt?: string) {
    const form = new FormData();
    if (file) form.set("file", file);
    return token().then(
      (valid) =>
        new NextRequest("http://localhost/api/admin/uploads", {
          method: "POST",
          headers: { cookie: `${ADMIN_SESSION_COOKIE}=${jwt ?? valid}` },
          body: form,
        }),
    );
  }

  it("sube una imagen válida a R2 y devuelve { key, url }", async () => {
    const response = await postUpload(await uploadRequest(new File([new Uint8Array([1, 2, 3])], "foto.png", { type: "image/png" })));
    expect(response.status).toBe(201);
    const body = (await response.json()) as { key: string; url: string };
    expect(body.key).toMatch(/^catalog\/[0-9a-f-]{36}\.png$/);
    expect(body.url).toBe(`https://assets.carasur.test/${body.key}`);

    const stored = await env.BUCKET!.get(body.key);
    expect(stored?.httpMetadata?.contentType).toBe("image/png");
  });

  it("acepta .jpeg para image/jpeg y guarda jpg", async () => {
    const response = await postUpload(await uploadRequest(new File([new Uint8Array([1])], "foto.JPEG", { type: "image/jpeg" })));
    expect(response.status).toBe(201);
    expect(((await response.json()) as { key: string }).key).toMatch(/\.jpg$/);
  });

  it("415 por MIME no permitido o extensión que no coincide", async () => {
    expect((await postUpload(await uploadRequest(new File(["x"], "a.svg", { type: "image/svg+xml" })))).status).toBe(415);
    expect((await postUpload(await uploadRequest(new File(["x"], "a.png", { type: "application/pdf" })))).status).toBe(415);
    expect((await postUpload(await uploadRequest(new File(["x"], "a.exe", { type: "image/png" })))).status).toBe(415);
  });

  it("413 por archivo vacío o mayor a 5 MB", async () => {
    expect((await postUpload(await uploadRequest(new File([], "a.png", { type: "image/png" })))).status).toBe(413);
    const big = new File([new Uint8Array(5 * 1024 * 1024 + 1)], "a.png", { type: "image/png" });
    expect((await postUpload(await uploadRequest(big))).status).toBe(413);
  });

  it("400 si no se envía archivo y no deja nada en el bucket", async () => {
    expect((await postUpload(await uploadRequest(null))).status).toBe(400);
    expect((await env.BUCKET!.list()).objects).toHaveLength(0);
  });
});
