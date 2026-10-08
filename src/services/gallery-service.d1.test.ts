import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vitest";

import { getFloorPlanItems, getWorkPhotos } from "@/data/gallery";
import { gallerySeed } from "@/data/gallery-seed";
import { GALLERY_LIMITS } from "@/lib/gallery/limits";
import {
  createGalleryItem,
  deleteGalleryItem,
  getAdminGallery,
  reorderGallery,
  setGalleryItemActive,
  updateGalleryItem,
} from "@/services/gallery-service";
import { ORPHAN_GRACE_MS, sweepOrphanedImages } from "@/services/media-service";
import { emptyBucket, resetCatalog } from "@/test/db";

let counter = 0;
async function storedKey(): Promise<string> {
  counter += 1;
  const key = `catalog/00000000-0000-4000-8000-${String(counter).padStart(12, "0")}.webp`;
  await env.BUCKET!.put(key, new Uint8Array([1]));
  return key;
}

const bucketKeys = async () => (await env.BUCKET!.list()).objects.map((object) => object.key).sort();

beforeEach(async () => {
  await resetCatalog();
  await emptyBucket();
});

describe("datos iniciales", () => {
  it("el seed carga las galerías y la landing las lee de D1 en orden", async () => {
    const plans = await getFloorPlanItems();
    expect(plans.map((item) => item.id)).toEqual(gallerySeed.filter((item) => item.kind === "plano").map((item) => item.id));
    expect(plans[0]).toMatchObject({ imageUrl: "/planos/20m2.png", title: "Refugio", meta: "20 m²" });
    expect((await getWorkPhotos()).map((item) => item.id)).toEqual(["obra-casa"]);
  });
});

describe("alta y edición", () => {
  it("crea un plano con imagen de R2 al final de la galería y devuelve su URL pública", async () => {
    const key = await storedKey();
    const created = await createGalleryItem("plano", { title: "Nuevo", areaM2: 45.5, description: "d", photoKey: key, active: true });
    expect(created).toMatchObject({ kind: "plano", title: "Nuevo", areaM2: 45.5, photo: `https://assets.carasur.test/${key}` });

    const plans = await getAdminGallery("plano");
    expect(plans.at(-1)!.id).toBe(created.id);
  });

  it("valida campos: plano sin título o superficie, imagen faltante, textos largos", async () => {
    const key = await storedKey();
    await expect(createGalleryItem("plano", { title: null, areaM2: 30, photoKey: key, active: true })).rejects.toMatchObject({ status: 400 });
    await expect(createGalleryItem("plano", { title: "x", areaM2: 0, photoKey: key, active: true })).rejects.toMatchObject({ status: 400 });
    await expect(createGalleryItem("obra", { active: true })).rejects.toMatchObject({ status: 400 });
    await expect(createGalleryItem("obra", { photoKey: null, active: true })).rejects.toMatchObject({ status: 400 });
    await expect(createGalleryItem("obra", { title: "x".repeat(121), photoKey: key, active: true })).rejects.toMatchObject({ status: 400 });
    await expect(createGalleryItem("obra", { photoKey: "https://otro.sitio/foto.png", active: true })).rejects.toMatchObject({ status: 400 });
    expect((await getAdminGallery("obra")).map((item) => item.id)).toEqual(["obra-casa"]);
  });

  it("una obra puede no tener título; la landing usa un texto alternativo por defecto", async () => {
    await createGalleryItem("obra", { photoKey: await storedKey(), active: true });
    expect((await getWorkPhotos()).at(-1)!.alt).toBe("Obra de Cara Sur");
  });

  it("al cambiar la imagen borra la anterior de R2; sin photoKey conserva la actual", async () => {
    const first = await storedKey();
    const created = await createGalleryItem("obra", { photoKey: first, active: true });

    const kept = await updateGalleryItem(created.id, { title: "Con título", active: true });
    expect(kept.photo).toContain(first);

    const second = await storedKey();
    await updateGalleryItem(created.id, { photoKey: second, active: true });
    expect(await bucketKeys()).toEqual([second]);
  });

  it("reemplazar la imagen de un ítem inicial no intenta borrar el archivo de public/", async () => {
    const key = await storedKey();
    const updated = await updateGalleryItem("plano-refugio", { title: "Refugio", areaM2: 20, photoKey: key, active: true });
    expect(updated.photo).toContain(key);
    expect(await bucketKeys()).toEqual([key]);
  });
});

describe("límite de cantidad", () => {
  it("rechaza con 409 al superar el máximo de la galería, sin dejar la fila", async () => {
    const statements = Array.from({ length: GALLERY_LIMITS.obra - 1 }, (_, index) =>
      env.DB.prepare(
        "INSERT INTO gallery_items (id, kind, photo_key, sort_order, active, created_at, updated_at) VALUES (?, 'obra', '/casa.png', ?, 1, 'x', 'x')",
      ).bind(`obra-${index}`, index + 1),
    );
    await env.DB.batch(statements);
    expect(await getAdminGallery("obra")).toHaveLength(GALLERY_LIMITS.obra);

    const key = await storedKey();
    await expect(createGalleryItem("obra", { photoKey: key, active: true })).rejects.toMatchObject({ status: 409 });
    expect(await getAdminGallery("obra")).toHaveLength(GALLERY_LIMITS.obra);

    // Los planos tienen su propio cupo.
    await expect(createGalleryItem("plano", { title: "p", areaM2: 10, photoKey: key, active: true })).resolves.toBeTruthy();
  });
});

describe("visibilidad, orden y borrado", () => {
  it("un ítem oculto sigue en el admin pero no en la landing", async () => {
    await setGalleryItemActive("plano-refugio", false);
    expect((await getFloorPlanItems()).map((item) => item.id)).not.toContain("plano-refugio");
    expect((await getAdminGallery("plano")).find((item) => item.id === "plano-refugio")!.active).toBe(false);
  });

  it("reordena la galería completa y rechaza listas incompletas o con ids ajenos", async () => {
    const ids = (await getAdminGallery("plano")).map((item) => item.id);
    const reversed = [...ids].reverse();
    expect((await reorderGallery("plano", reversed)).map((item) => item.id)).toEqual(reversed);
    expect((await getFloorPlanItems()).map((item) => item.id)).toEqual(reversed);

    await expect(reorderGallery("plano", ids.slice(1))).rejects.toMatchObject({ status: 400 });
    await expect(reorderGallery("plano", [...ids.slice(1), "obra-casa"])).rejects.toMatchObject({ status: 400 });
    await expect(reorderGallery("plano", [...ids, ids[0]])).rejects.toMatchObject({ status: 400 });
  });

  it("borrar quita la fila y su imagen de R2; un id inexistente da 404", async () => {
    const key = await storedKey();
    const created = await createGalleryItem("obra", { photoKey: key, active: true });
    await deleteGalleryItem(created.id);
    expect((await getAdminGallery("obra")).map((item) => item.id)).toEqual(["obra-casa"]);
    expect(await bucketKeys()).toEqual([]);
    await expect(deleteGalleryItem(created.id)).rejects.toMatchObject({ status: 404 });
  });

  it("el barrido de huérfanas respeta las imágenes de la galería", async () => {
    const key = await storedKey();
    await createGalleryItem("obra", { photoKey: key, active: true });
    expect(await sweepOrphanedImages(env, { now: Date.now() + ORPHAN_GRACE_MS + 60_000 })).toBe(0);
    expect(await bucketKeys()).toEqual([key]);
  });
});
