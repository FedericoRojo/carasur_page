import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getCotizadorCatalog } from "@/data/catalog";
import { getCloudflareBindings } from "@/db/env";
import { createLine } from "@/services/admin-catalog-service";
import { ORPHAN_GRACE_MS, sweepOrphanedImages, uploadImage } from "@/services/media-service";
import { emptyBucket, resetCatalog } from "@/test/db";

const REFERENCED = "catalog/11111111-1111-4111-8111-111111111111.png";
const ORPHAN = "catalog/22222222-2222-4222-8222-222222222222.png";
const FOREIGN = "otra-carpeta/33333333-3333-4333-8333-333333333333.png";

const keys = async () => (await env.BUCKET!.list()).objects.map((object) => object.key).sort();
const afterGrace = () => Date.now() + ORPHAN_GRACE_MS + 60_000;

beforeEach(async () => {
  await resetCatalog();
  await emptyBucket();
});

describe("barrido de imágenes huérfanas", () => {
  it("borra las no referenciadas con más de 24 h y conserva el resto", async () => {
    for (const key of [REFERENCED, ORPHAN, FOREIGN]) await env.BUCKET!.put(key, new Uint8Array([1]));
    await createLine({ name: "Con foto", pricePerDimension: 1, description: null, active: true, photoKey: REFERENCED });

    expect(await sweepOrphanedImages(env)).toBe(0); // todo es reciente
    expect(await keys()).toEqual([FOREIGN, ORPHAN, REFERENCED].sort());

    expect(await sweepOrphanedImages(env, { now: afterGrace() })).toBe(1);
    expect(await keys()).toEqual([FOREIGN, REFERENCED].sort()); // la referenciada y la de otro prefijo siguen
  });

  it("también respeta las referencias de opciones y extras", async () => {
    await env.BUCKET!.put(ORPHAN, new Uint8Array([1]));
    await env.DB.prepare("UPDATE extras SET photo_key = ? WHERE id = (SELECT id FROM extras LIMIT 1)").bind(ORPHAN).run();
    expect(await sweepOrphanedImages(env, { now: afterGrace() })).toBe(0);
    expect(await keys()).toEqual([ORPHAN]);
  });

  it("una subida nueva dispara el barrido sin borrar la imagen recién subida", async () => {
    await env.BUCKET!.put(ORPHAN, new Uint8Array([1]));
    // El barrido interno usa la hora real: la huérfana es reciente, así que sobrevive.
    const uploaded = await uploadImage(env, new File([new Uint8Array([1, 2])], "a.png", { type: "image/png" }));
    expect(await keys()).toEqual([ORPHAN, uploaded.key].sort());
  });
});

describe("catálogo público sin fallback al seed", () => {
  it("falla si no hay bindings de D1 en lugar de devolver el seed", async () => {
    vi.mocked(getCloudflareBindings).mockResolvedValueOnce(null);
    await expect(getCotizadorCatalog()).rejects.toThrow(/D1/);
  });

  it("falla si la base no está inicializada (sin configuración del cotizador)", async () => {
    await env.DB.batch([env.DB.prepare("DELETE FROM cotizador_settings")]);
    await expect(getCotizadorCatalog()).rejects.toThrow();
  });
});
