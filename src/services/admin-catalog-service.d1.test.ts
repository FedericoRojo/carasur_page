import { env } from "cloudflare:workers";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { seedCatalog } from "@/data/seed";
import {
  createCharacteristic,
  createExtra,
  createLine,
  createOption,
  getAdminCatalog,
  setCharacteristicActive,
  setExtraActive,
  setLineActive,
  setOptionActive,
  updateCharacteristic,
  updateExtra,
  updateLine,
  updateLineRelations,
  updateOption,
  updateSettings,
} from "@/services/admin-catalog-service";
import { CatalogError } from "@/services/catalog-errors";
import { emptyBucket, resetCatalog } from "@/test/db";

const KEY_A = "catalog/11111111-1111-4111-8111-111111111111.png";
const KEY_B = "catalog/22222222-2222-4222-8222-222222222222.png";

async function putObject(key: string) {
  await env.BUCKET!.put(key, new Uint8Array([1, 2, 3]));
}

async function bucketKeys(): Promise<string[]> {
  return (await env.BUCKET!.list()).objects.map((object) => object.key).sort();
}

async function expectCatalogError(promise: Promise<unknown>, status: number, message?: RegExp) {
  const error = await promise.then(
    () => null,
    (caught: unknown) => caught,
  );
  expect(error).toBeInstanceOf(CatalogError);
  expect((error as CatalogError).status).toBe(status);
  if (message) expect((error as CatalogError).message).toMatch(message);
}

beforeEach(async () => {
  await resetCatalog();
  await emptyBucket();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("líneas", () => {
  const input = { name: "Línea Nueva", pricePerDimension: 40_000, description: "Desc", active: true };

  it("crea con slug único derivado del nombre", async () => {
    const first = await createLine(input);
    const second = await createLine(input);

    expect(first.slug).toBe("linea-nueva");
    expect(second.slug).toBe("linea-nueva-2");
    expect(first.id).toMatch(/^line-/);
    expect(first.photo).toBe("/casa.png"); // sin photoKey la UI usa la imagen provisoria
  });

  it("el slug no cambia al renombrar y el id es inmutable", async () => {
    const created = await createLine(input);
    const updated = await updateLine(created.id, { ...input, name: "Otro Nombre" });

    expect(updated.id).toBe(created.id);
    expect(updated.slug).toBe("linea-nueva");
    expect(updated.name).toBe("Otro Nombre");
  });

  it("rechaza precios no enteros o negativos, estado no booleano y nombre vacío", async () => {
    await expectCatalogError(createLine({ ...input, pricePerDimension: 10.5 }), 400);
    await expectCatalogError(createLine({ ...input, pricePerDimension: -1 }), 400);
    await expectCatalogError(createLine({ ...input, active: "yes" as unknown as boolean }), 400);
    await expectCatalogError(createLine({ ...input, name: "  " }), 400);
  });

  it("acepta precio null (línea a presupuestar)", async () => {
    const created = await createLine({ ...input, pricePerDimension: null });
    expect(created.pricePerDimension).toBeNull();
  });

  it("devuelve 404 si la línea no existe", async () => {
    await expectCatalogError(updateLine("line-nope", input), 404);
    await expectCatalogError(setLineActive("line-nope", false), 404);
  });

  it("no permite desactivar la línea predeterminada (PATCH ni PUT)", async () => {
    const defaultLine = seedCatalog.lines.find((line) => line.id === seedCatalog.defaultLineId)!;
    await expectCatalogError(setLineActive(defaultLine.id, false), 409, /predeterminada/);
    await expectCatalogError(
      updateLine(defaultLine.id, { ...input, name: defaultLine.name, active: false }),
      409,
      /predeterminada/,
    );
    const other = seedCatalog.lines.find((line) => line.id !== seedCatalog.defaultLineId)!;
    expect((await setLineActive(other.id, false)).active).toBe(false);
    expect((await setLineActive(other.id, true)).active).toBe(true);
  });
});

describe("características", () => {
  it("crea, edita y activa/desactiva", async () => {
    const created = await createCharacteristic({ title: "Pisos", description: "Tipo de piso", active: true });
    const updated = await updateCharacteristic(created.id, { title: "Pisos 2", description: "x", active: true });
    expect(updated).toMatchObject({ id: created.id, title: "Pisos 2" });
    expect((await setCharacteristicActive(created.id, false)).active).toBe(false);
    await expectCatalogError(setCharacteristicActive("characteristic-nope", true), 404);
  });
});

describe("opciones", () => {
  const characteristic = seedCatalog.characteristics[0];
  const base = { title: "Opción de prueba", description: "Desc", active: true };

  it("createOption valida que la característica exista", async () => {
    await expectCatalogError(
      createOption({ ...base, characteristicId: "characteristic-inexistente" }),
      400,
      /característica indicada no existe/,
    );
  });

  it("createOption rechaza títulos duplicados dentro de la característica", async () => {
    await createOption({ ...base, characteristicId: characteristic.id });
    await expectCatalogError(createOption({ ...base, characteristicId: characteristic.id }), 409, /Ya existe/);
  });

  it("el mismo título puede repetirse en otra característica", async () => {
    const other = await createCharacteristic({ title: "Otra", description: "x", active: true });
    await createOption({ ...base, characteristicId: characteristic.id });
    const created = await createOption({ ...base, characteristicId: other.id });
    expect(created.characteristicId).toBe(other.id);
  });

  it("updateOption devuelve el characteristicId guardado y no permite moverla", async () => {
    const created = await createOption({ ...base, characteristicId: characteristic.id });
    const other = await createCharacteristic({ title: "Otra", description: "x", active: true });

    await expectCatalogError(
      updateOption(created.id, { ...base, characteristicId: other.id }),
      400,
      /no puede cambiar de característica/,
    );
    const updated = await updateOption(created.id, { ...base, title: "Renombrada" });
    expect(updated.characteristicId).toBe(characteristic.id);
    expect(updated.title).toBe("Renombrada");

    const row = await env.DB.prepare("SELECT characteristic_id FROM feature_options WHERE id = ?")
      .bind(created.id)
      .first<{ characteristic_id: string }>();
    expect(row!.characteristic_id).toBe(characteristic.id);
  });

  it("updateOption valida título único excluyendo la propia opción", async () => {
    const a = await createOption({ ...base, characteristicId: characteristic.id, title: "A" });
    await createOption({ ...base, characteristicId: characteristic.id, title: "B" });
    expect((await updateOption(a.id, { ...base, title: "A", description: "otra" })).description).toBe("otra");
    await expectCatalogError(updateOption(a.id, { ...base, title: "B" }), 409);
  });

  it("devuelve 404 al activar una opción inexistente", async () => {
    await expectCatalogError(setOptionActive("option-nope", true), 404);
  });
});

describe("extras", () => {
  const base = { title: "Deck", description: "Deck de madera", price: 1_200, priceType: "fixed" as const, active: true };

  it("crea y edita con ambos tipos de precio", async () => {
    const created = await createExtra(base);
    const updated = await updateExtra(created.id, { ...base, price: 90, priceType: "per_m2" });
    expect(updated).toMatchObject({ id: created.id, price: 90, priceType: "per_m2" });
    expect((await setExtraActive(created.id, false)).active).toBe(false);
  });

  it("rechaza precios inválidos y tipos desconocidos", async () => {
    await expectCatalogError(createExtra({ ...base, price: -5 }), 400);
    await expectCatalogError(createExtra({ ...base, price: 1.5 }), 400);
    await expectCatalogError(createExtra({ ...base, priceType: "per_unit" as never }), 400);
  });
});

describe("restricciones de la base", () => {
  it("los CHECK de extras rechazan precio negativo y price_type desconocido", async () => {
    const insert = (price: number, type: string) =>
      env.DB.prepare(
        "INSERT INTO extras (id, title, description, price, price_type, active, created_at, updated_at) VALUES (?, 't', 'd', ?, ?, 1, 'now', 'now')",
      )
        .bind(`extra-${price}-${type}`, price, type)
        .run();

    await expect(insert(-1, "fixed")).rejects.toThrow();
    await expect(insert(1, "weird")).rejects.toThrow();
    await expect(insert(1, "per_m2")).resolves.toBeDefined();
  });

  it("las claves foráneas están activas", async () => {
    await expect(
      env.DB.prepare(
        "INSERT INTO feature_options (id, characteristic_id, title, description, active, created_at, updated_at) VALUES ('o', 'missing', 't', 'd', 1, 'now', 'now')",
      ).run(),
    ).rejects.toThrow(/FOREIGN KEY/i);
  });

  it("line_features exige que la opción pertenezca a la característica (FK compuesto)", async () => {
    const [a, b] = seedCatalog.characteristics;
    const optionOfB = seedCatalog.options.find((option) => option.characteristicId === b.id)!;
    await expect(
      env.DB.prepare(
        "INSERT INTO line_features (line_id, characteristic_id, included_option_id, show_in_cotizador, created_at, updated_at) VALUES (?, ?, ?, 0, 'now', 'now')",
      )
        .bind(seedCatalog.defaultLineId, a.id, optionOfB.id)
        .run(),
    ).rejects.toThrow();
  });

  it("no se puede borrar una línea referenciada (ON DELETE RESTRICT)", async () => {
    await expect(env.DB.prepare("DELETE FROM lines WHERE id = ?").bind(seedCatalog.defaultLineId).run()).rejects.toThrow();
  });
});

describe("relaciones de línea", () => {
  const optionsOf = (characteristicId: string) => seedCatalog.options.filter((o) => o.characteristicId === characteristicId);

  async function newLine() {
    return (await createLine({ name: "Rel", pricePerDimension: 1, description: null, active: true })).id;
  }

  async function relationCounts(lineId: string) {
    const features = await env.DB.prepare("SELECT COUNT(*) AS n FROM line_features WHERE line_id = ?")
      .bind(lineId)
      .first<{ n: number }>();
    const extrasCount = await env.DB.prepare("SELECT COUNT(*) AS n FROM line_extras WHERE line_id = ?")
      .bind(lineId)
      .first<{ n: number }>();
    return { features: features!.n, extras: extrasCount!.n };
  }

  it("reemplaza las relaciones existentes", async () => {
    const lineId = await newLine();
    const [c1, c2] = seedCatalog.characteristics;
    await updateLineRelations(
      lineId,
      [
        { lineId, includedOptionId: optionsOf(c1.id)[0].id, showInCotizador: true },
        { lineId, includedOptionId: optionsOf(c2.id)[0].id, showInCotizador: false },
      ],
      [{ lineId, extraId: seedCatalog.extras[0].id }],
    );
    expect(await relationCounts(lineId)).toEqual({ features: 2, extras: 1 });

    await updateLineRelations(lineId, [{ lineId, includedOptionId: optionsOf(c1.id)[0].id, showInCotizador: false }], []);
    expect(await relationCounts(lineId)).toEqual({ features: 1, extras: 0 });

    const catalog = await getAdminCatalog();
    expect(catalog.lineCharacteristics.filter((r) => r.lineId === lineId)).toEqual([
      { lineId, includedOptionId: optionsOf(c1.id)[0].id, showInCotizador: false },
    ]);
  });

  it("valida todo antes del batch: una relación inválida no deja estado parcial", async () => {
    const lineId = await newLine();
    const [c1] = seedCatalog.characteristics;
    await updateLineRelations(lineId, [{ lineId, includedOptionId: optionsOf(c1.id)[0].id, showInCotizador: true }], []);
    const before = await relationCounts(lineId);

    await expectCatalogError(
      updateLineRelations(lineId, [{ lineId, includedOptionId: "option-nope", showInCotizador: true }], []),
      400,
      /no existe/,
    );
    await expectCatalogError(updateLineRelations(lineId, [], [{ lineId, extraId: "extra-nope" }]), 400, /extras/);
    expect(await relationCounts(lineId)).toEqual(before);
  });

  it("rechaza dos opciones de la misma característica, repetidos y opciones desactivadas", async () => {
    const lineId = await newLine();
    const options = seedCatalog.characteristics.map((c) => optionsOf(c.id)).find((list) => list.length > 1)!;

    await expectCatalogError(
      updateLineRelations(
        lineId,
        options.slice(0, 2).map((o) => ({ lineId, includedOptionId: o.id, showInCotizador: true })),
        [],
      ),
      400,
      /una opción por característica/,
    );
    await expectCatalogError(
      updateLineRelations(
        lineId,
        [options[0], options[0]].map((o) => ({ lineId, includedOptionId: o.id, showInCotizador: true })),
        [],
      ),
      400,
      /repetidas/,
    );
    await expectCatalogError(
      updateLineRelations(
        lineId,
        [],
        [
          { lineId, extraId: seedCatalog.extras[0].id },
          { lineId, extraId: seedCatalog.extras[0].id },
        ],
      ),
      400,
      /repetidos/,
    );

    await setOptionActive(options[0].id, false);
    await expectCatalogError(
      updateLineRelations(lineId, [{ lineId, includedOptionId: options[0].id, showInCotizador: true }], []),
      400,
      /desactivada/,
    );
  });

  it("404 si la línea no existe", async () => {
    await expectCatalogError(updateLineRelations("line-nope", [], []), 404);
  });
});

describe("configuración", () => {
  it("actualiza mínimo e incremento y valida la línea predeterminada", async () => {
    const updated = await updateSettings({ minValue: 40, increment: 5 });
    expect(updated).toMatchObject({ minValue: 40, increment: 5, defaultLineId: seedCatalog.defaultLineId });

    await expectCatalogError(updateSettings({ minValue: 0 }), 400);
    await expectCatalogError(updateSettings({ increment: -1 }), 400);
    await expectCatalogError(updateSettings({ defaultLineId: "line-nope" }), 400, /no existe/);

    const other = seedCatalog.lines.find((line) => line.id !== seedCatalog.defaultLineId)!;
    await setLineActive(other.id, false);
    await expectCatalogError(updateSettings({ defaultLineId: other.id }), 400, /activa/);
    await setLineActive(other.id, true);
    expect((await updateSettings({ defaultLineId: other.id })).defaultLineId).toBe(other.id);
  });
});

describe("imágenes (photoKey) y R2", () => {
  const lineInput = { name: "Con foto", pricePerDimension: 10, description: null, active: true };

  it("guarda la key, la expone como URL pública y rechaza Data URLs, URLs y keys mal formadas", async () => {
    await putObject(KEY_A);
    const created = await createLine({ ...lineInput, photoKey: KEY_A });
    expect(created.photo).toBe(`https://assets.carasur.test/${KEY_A}`);

    for (const invalid of ["data:image/png;base64,AAAA", "https://evil.test/a.png", "../etc/passwd", "catalog/not-a-uuid.png"]) {
      await expectCatalogError(createLine({ ...lineInput, photoKey: invalid }), 400, /imagen no es válida/);
    }
  });

  it("rechaza una key que no existe en R2", async () => {
    await expectCatalogError(createLine({ ...lineInput, photoKey: KEY_A }), 400, /no existe en el almacenamiento/);
  });

  it("si D1 falla después de validar, borra el objeto recién subido", async () => {
    await putObject(KEY_A);
    const first = await createLine(lineInput);
    // Fuerza una colisión de PRIMARY KEY: la próxima UUID repite el id de la línea ya creada.
    const taken = first.id.replace(/^line-/, "") as `${string}-${string}-${string}-${string}-${string}`;
    vi.spyOn(crypto, "randomUUID").mockReturnValue(taken);

    await expect(createLine({ ...lineInput, name: "Otra", photoKey: KEY_A })).rejects.toThrow();
    expect(await bucketKeys()).not.toContain(KEY_A);
  });

  it("al reemplazar la imagen borra la anterior; undefined la conserva; null la quita", async () => {
    await putObject(KEY_A);
    await putObject(KEY_B);
    const created = await createLine({ ...lineInput, photoKey: KEY_A });

    const kept = await updateLine(created.id, lineInput); // photoKey undefined
    expect(kept.photo).toContain(KEY_A);
    expect(await bucketKeys()).toEqual([KEY_A, KEY_B]);

    const replaced = await updateLine(created.id, { ...lineInput, photoKey: KEY_B });
    expect(replaced.photo).toContain(KEY_B);
    expect(await bucketKeys()).toEqual([KEY_B]);

    const removed = await updateLine(created.id, { ...lineInput, photoKey: null });
    expect(removed.photo).toBe("/casa.png");
    expect(await bucketKeys()).toEqual([]);
  });

  it("opciones y extras aceptan photoKey; la opción devuelve photo undefined al quitarla", async () => {
    await putObject(KEY_A);
    await putObject(KEY_B);
    const characteristic = seedCatalog.characteristics[0];
    const option = await createOption({
      characteristicId: characteristic.id,
      title: "Con foto",
      description: "d",
      active: true,
      photoKey: KEY_A,
    });
    expect(option.photo).toContain(KEY_A);
    const cleared = await updateOption(option.id, { title: "Con foto", description: "d", active: true, photoKey: null });
    expect(cleared.photo).toBeUndefined();

    const extra = await createExtra({
      title: "E",
      description: "d",
      price: 1,
      priceType: "fixed",
      active: true,
      photoKey: KEY_B,
    });
    expect(extra.photo).toContain(KEY_B);
  });

  it("conserva el valor legacy del seed (/casa.png) sin tocar R2", async () => {
    const option = seedCatalog.options.find((o) => o.photo === "/casa.png")!;
    const updated = await updateOption(option.id, {
      title: option.title,
      description: option.description,
      active: option.active,
    });
    expect(updated.photo).toBe("/casa.png");
  });
});
