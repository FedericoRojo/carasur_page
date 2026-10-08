import "server-only";

import { eq } from "drizzle-orm";

import type {
  Catalog,
  Characteristic,
  Extra,
  ExtraPriceType,
  Id,
  Line,
  LineCharacteristic,
  LineExtra,
  Option,
  SurfaceConfig,
} from "@/lib/cotizador/types";
import { createCatalogDatabase, type CatalogDatabase } from "@/db/client";
import { getCloudflareBindings, type CloudflareBindings } from "@/db/env";
import { characteristics, cotizadorSettings, extras, featureOptions, lines } from "@/db/schema";
import { CatalogRepository } from "@/repositories/catalog-repository";
import { CatalogError } from "@/services/catalog-errors";
import { withPhotoChange, type PhotoKeyInput } from "@/services/media-service";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

interface Context {
  bindings: CloudflareBindings;
  db: CatalogDatabase;
  repo: CatalogRepository;
}

function now(): string {
  return new Date().toISOString();
}

function requireText(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim() === "") throw new CatalogError(400, `${field} es obligatorio.`);
  return value.trim();
}

function requireBoolean(value: unknown, field: string): boolean {
  if (typeof value !== "boolean") throw new CatalogError(400, `${field} debe ser booleano.`);
  return value;
}

/** Precios: enteros en USD, sin centavos. */
function requirePrice(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    throw new CatalogError(400, `${field} debe ser un entero mayor o igual a cero.`);
  }
  return value;
}

function slugify(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "linea"
  );
}

async function getContext(): Promise<Context> {
  const bindings = await getCloudflareBindings();
  if (!bindings) throw new Error("La base D1 no está disponible.");
  const db = createCatalogDatabase(bindings.DB);
  return { bindings, db, repo: new CatalogRepository(db, { publicR2Url: bindings.PUBLIC_R2_URL }) };
}

async function uniqueSlug(repo: CatalogRepository, base: string): Promise<string> {
  let slug = base;
  let suffix = 2;
  while (await repo.slugTaken(slug)) slug = `${base}-${suffix++}`;
  return slug;
}

// ---------------------------------------------------------------------------
// Lines
// ---------------------------------------------------------------------------

export interface LineInput {
  name: string;
  pricePerDimension: number | null;
  /** Ver `PhotoKeyInput`. */
  photoKey?: PhotoKeyInput;
  description: string | null;
  active: boolean;
}

function validateLine(input: LineInput) {
  const name = requireText(input.name, "El nombre de la línea");
  const price = input.pricePerDimension === null ? null : requirePrice(input.pricePerDimension, "El precio por m²");
  const active = requireBoolean(input.active, "El estado active");
  const description = typeof input.description === "string" && input.description.trim() ? input.description.trim() : null;
  return { name, price, active, description };
}

export async function createLine(input: LineInput): Promise<Line> {
  const { bindings, db, repo } = await getContext();
  const { name, price, active, description } = validateLine(input);
  const id = `line-${crypto.randomUUID()}`;
  const slug = await uniqueSlug(repo, slugify(name));
  const ts = now();
  await withPhotoChange(bindings, input.photoKey, null, (photoKey) =>
    db.insert(lines).values({ id, name, slug, pricePerM2: price, photoKey, description, active, createdAt: ts, updatedAt: ts }),
  );
  return repo.toLine((await repo.findLineRow(id))!);
}

export async function updateLine(id: Id, input: LineInput): Promise<Line> {
  const { bindings, db, repo } = await getContext();
  const { name, price, active, description } = validateLine(input);
  const existing = await repo.findLineRow(id);
  if (!existing) throw new CatalogError(404, "La línea no existe.");
  if (!active) await assertNotDefaultLine(repo, id);
  // El slug es la URL pública de la línea: no cambia aunque cambie el nombre.
  await withPhotoChange(bindings, input.photoKey, existing.photoKey, (photoKey) =>
    db.update(lines).set({ name, pricePerM2: price, photoKey, description, active, updatedAt: now() }).where(eq(lines.id, id)),
  );
  return repo.toLine((await repo.findLineRow(id))!);
}

async function assertNotDefaultLine(repo: CatalogRepository, id: Id): Promise<void> {
  if ((await repo.getDefaultLineId()) === id) {
    throw new CatalogError(409, "No se puede desactivar la línea predeterminada. Cambiala primero.");
  }
}

export async function setLineActive(id: Id, active: boolean): Promise<Line> {
  const { db, repo } = await getContext();
  if (!(await repo.lineExists(id))) throw new CatalogError(404, "La línea no existe.");
  if (!active) await assertNotDefaultLine(repo, id);
  await db.update(lines).set({ active, updatedAt: now() }).where(eq(lines.id, id));
  return repo.toLine((await repo.findLineRow(id))!);
}

// ---------------------------------------------------------------------------
// Characteristics
// ---------------------------------------------------------------------------

export interface CharacteristicInput {
  title: string;
  description: string;
  active: boolean;
}

function validateCharacteristic(input: CharacteristicInput) {
  return {
    title: requireText(input.title, "El título de la característica"),
    description: requireText(input.description, "La descripción de la característica"),
    active: requireBoolean(input.active, "El estado active"),
  };
}

export async function createCharacteristic(input: CharacteristicInput): Promise<Characteristic> {
  const { db, repo } = await getContext();
  const values = validateCharacteristic(input);
  const id = `characteristic-${crypto.randomUUID()}`;
  const ts = now();
  await db.insert(characteristics).values({ id, ...values, createdAt: ts, updatedAt: ts });
  return repo.toCharacteristic((await repo.findCharacteristicRow(id))!);
}

export async function updateCharacteristic(id: Id, input: CharacteristicInput): Promise<Characteristic> {
  const { db, repo } = await getContext();
  const values = validateCharacteristic(input);
  if (!(await repo.characteristicExists(id))) throw new CatalogError(404, "La característica no existe.");
  await db.update(characteristics).set({ ...values, updatedAt: now() }).where(eq(characteristics.id, id));
  return repo.toCharacteristic((await repo.findCharacteristicRow(id))!);
}

export async function setCharacteristicActive(id: Id, active: boolean): Promise<Characteristic> {
  const { db, repo } = await getContext();
  if (!(await repo.characteristicExists(id))) throw new CatalogError(404, "La característica no existe.");
  await db.update(characteristics).set({ active, updatedAt: now() }).where(eq(characteristics.id, id));
  return repo.toCharacteristic((await repo.findCharacteristicRow(id))!);
}

// ---------------------------------------------------------------------------
// Options
// ---------------------------------------------------------------------------

interface OptionFields {
  title: string;
  /** Ver `PhotoKeyInput`. */
  photoKey?: PhotoKeyInput;
  description: string;
  active: boolean;
}

export interface OptionCreateInput extends OptionFields {
  characteristicId: Id;
}

/**
 * La pertenencia de una opción a su característica es inmutable (la usan los `line_features`).
 * Si el cliente manda `characteristicId` en un update, tiene que coincidir con el guardado.
 */
export interface OptionUpdateInput extends OptionFields {
  characteristicId?: Id;
}

function validateOption(input: OptionFields) {
  return {
    title: requireText(input.title, "El título de la opción"),
    description: requireText(input.description, "La descripción de la opción"),
    active: requireBoolean(input.active, "El estado active"),
  };
}

export async function createOption(input: OptionCreateInput): Promise<Option> {
  const { bindings, db, repo } = await getContext();
  const values = validateOption(input);
  const characteristicId = requireText(input.characteristicId, "La característica de la opción");
  if (!(await repo.characteristicExists(characteristicId))) {
    throw new CatalogError(400, "La característica indicada no existe.");
  }
  if (await repo.optionTitleTaken(characteristicId, values.title)) {
    throw new CatalogError(409, "Ya existe una opción con ese título en la característica.");
  }
  const id = `option-${crypto.randomUUID()}`;
  const ts = now();
  await withPhotoChange(bindings, input.photoKey, null, (photoKey) =>
    db.insert(featureOptions).values({ id, characteristicId, ...values, photoKey, createdAt: ts, updatedAt: ts }),
  );
  return repo.toOption((await repo.findOptionRow(id))!);
}

export async function updateOption(id: Id, input: OptionUpdateInput): Promise<Option> {
  const { bindings, db, repo } = await getContext();
  const { title, description, active } = validateOption(input);
  const existing = await repo.findOptionRow(id);
  if (!existing) throw new CatalogError(404, "La opción no existe.");
  if (input.characteristicId !== undefined && input.characteristicId !== existing.characteristicId) {
    throw new CatalogError(400, "Una opción no puede cambiar de característica.");
  }
  if (await repo.optionTitleTaken(existing.characteristicId, title, id)) {
    throw new CatalogError(409, "Ya existe una opción con ese título en la característica.");
  }
  await withPhotoChange(bindings, input.photoKey, existing.photoKey, (photoKey) =>
    db.update(featureOptions).set({ title, description, active, photoKey, updatedAt: now() }).where(eq(featureOptions.id, id)),
  );
  return repo.toOption((await repo.findOptionRow(id))!);
}

export async function setOptionActive(id: Id, active: boolean): Promise<Option> {
  const { db, repo } = await getContext();
  if (!(await repo.findOptionRow(id))) throw new CatalogError(404, "La opción no existe.");
  await db.update(featureOptions).set({ active, updatedAt: now() }).where(eq(featureOptions.id, id));
  return repo.toOption((await repo.findOptionRow(id))!);
}

// ---------------------------------------------------------------------------
// Extras
// ---------------------------------------------------------------------------

export interface ExtraInput {
  title: string;
  description: string;
  /** Ver `PhotoKeyInput`. */
  photoKey?: PhotoKeyInput;
  price: number;
  priceType: ExtraPriceType;
  active: boolean;
}

function validateExtra(input: ExtraInput) {
  if (input.priceType !== "fixed" && input.priceType !== "per_m2") {
    throw new CatalogError(400, "El tipo de precio debe ser fixed o per_m2.");
  }
  return {
    title: requireText(input.title, "El título del extra"),
    description: requireText(input.description, "La descripción del extra"),
    price: requirePrice(input.price, "El precio"),
    priceType: input.priceType,
    active: requireBoolean(input.active, "El estado active"),
  };
}

export async function createExtra(input: ExtraInput): Promise<Extra> {
  const { bindings, db, repo } = await getContext();
  const values = validateExtra(input);
  const id = `extra-${crypto.randomUUID()}`;
  const ts = now();
  await withPhotoChange(bindings, input.photoKey, null, (photoKey) =>
    db.insert(extras).values({ id, ...values, photoKey, createdAt: ts, updatedAt: ts }),
  );
  return repo.toExtra((await repo.findExtraRow(id))!);
}

export async function updateExtra(id: Id, input: ExtraInput): Promise<Extra> {
  const { bindings, db, repo } = await getContext();
  const values = validateExtra(input);
  const existing = await repo.findExtraRow(id);
  if (!existing) throw new CatalogError(404, "El extra no existe.");
  await withPhotoChange(bindings, input.photoKey, existing.photoKey, (photoKey) =>
    db.update(extras).set({ ...values, photoKey, updatedAt: now() }).where(eq(extras.id, id)),
  );
  return repo.toExtra((await repo.findExtraRow(id))!);
}

export async function setExtraActive(id: Id, active: boolean): Promise<Extra> {
  const { db, repo } = await getContext();
  if (!(await repo.findExtraRow(id))) throw new CatalogError(404, "El extra no existe.");
  await db.update(extras).set({ active, updatedAt: now() }).where(eq(extras.id, id));
  return repo.toExtra((await repo.findExtraRow(id))!);
}

// ---------------------------------------------------------------------------
// Line relations (features + extras)
// ---------------------------------------------------------------------------

/**
 * Reemplaza todas las relaciones de una línea. Primero valida con lecturas; recién
 * después ejecuta un único `DB.batch` (DELETE + INSERT) para que D1 lo aplique atómicamente.
 */
export async function updateLineRelations(
  lineId: Id,
  featureRelations: LineCharacteristic[],
  extraRelations: LineExtra[],
): Promise<void> {
  const { bindings, repo } = await getContext();
  if (!(await repo.lineExists(lineId))) throw new CatalogError(404, "La línea no existe.");
  if (!Array.isArray(featureRelations) || !Array.isArray(extraRelations)) {
    throw new CatalogError(400, "Las relaciones deben ser listas.");
  }

  const optionIds = featureRelations.map((relation) => relation.includedOptionId);
  if (new Set(optionIds).size !== optionIds.length) {
    throw new CatalogError(400, "Hay opciones repetidas en las relaciones de la línea.");
  }
  const optionRows = new Map((await repo.findOptionRows(optionIds)).map((row) => [row.id, row]));
  const usedCharacteristics = new Set<string>();
  for (const relation of featureRelations) {
    const option = optionRows.get(relation.includedOptionId);
    if (!option) throw new CatalogError(400, `La opción ${relation.includedOptionId} no existe.`);
    if (!option.active) throw new CatalogError(400, `La opción "${option.title}" está desactivada.`);
    if (usedCharacteristics.has(option.characteristicId)) {
      throw new CatalogError(400, "Una línea solo puede incluir una opción por característica.");
    }
    usedCharacteristics.add(option.characteristicId);
  }

  const extraIds = extraRelations.map((relation) => relation.extraId);
  if (new Set(extraIds).size !== extraIds.length) {
    throw new CatalogError(400, "Hay extras repetidos en las relaciones de la línea.");
  }
  if (!(await repo.extrasExist(extraIds))) throw new CatalogError(400, "Alguno de los extras seleccionados no existe.");

  const ts = now();
  const statements: D1PreparedStatement[] = [
    bindings.DB.prepare("DELETE FROM line_features WHERE line_id = ?").bind(lineId),
    bindings.DB.prepare("DELETE FROM line_extras WHERE line_id = ?").bind(lineId),
    ...featureRelations.map((relation) =>
      bindings.DB.prepare(
        "INSERT INTO line_features (line_id, characteristic_id, included_option_id, show_in_cotizador, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
      ).bind(
        lineId,
        optionRows.get(relation.includedOptionId)!.characteristicId,
        relation.includedOptionId,
        relation.showInCotizador ? 1 : 0,
        ts,
        ts,
      ),
    ),
    ...extraRelations.map((relation) =>
      bindings.DB.prepare("INSERT INTO line_extras (line_id, extra_id, created_at) VALUES (?, ?, ?)").bind(
        lineId,
        relation.extraId,
        ts,
      ),
    ),
  ];
  await bindings.DB.batch(statements);
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export async function updateSettings(input: {
  defaultLineId?: Id;
  minValue?: number;
  increment?: number;
}): Promise<SurfaceConfig & { defaultLineId: Id }> {
  const { db, repo } = await getContext();
  const settings = await repo.getSettingsRow();
  if (!settings) throw new CatalogError(404, "No existe la configuración del cotizador.");

  const defaultLineId = input.defaultLineId ?? settings.defaultLineId;
  const minValue = input.minValue ?? settings.minValue;
  const increment = input.increment ?? settings.increment;

  if (!Number.isFinite(minValue) || minValue <= 0) {
    throw new CatalogError(400, "El mínimo de superficie debe ser mayor a cero.");
  }
  if (!Number.isFinite(increment) || increment <= 0) {
    throw new CatalogError(400, "El incremento de superficie debe ser mayor a cero.");
  }

  if (input.defaultLineId !== undefined) {
    const line = await repo.findLineRow(input.defaultLineId);
    if (!line) throw new CatalogError(400, "La línea predeterminada no existe.");
    if (!line.active) throw new CatalogError(400, "La línea predeterminada debe estar activa.");
  }

  await db
    .update(cotizadorSettings)
    .set({ defaultLineId, minValue, increment, updatedAt: now() })
    .where(eq(cotizadorSettings.id, "default"));

  return { id: "default", defaultLineId, minValue, increment };
}

// ---------------------------------------------------------------------------
// Full catalog read for admin (includes inactive)
// ---------------------------------------------------------------------------

export async function getAdminCatalog(): Promise<Catalog> {
  const { repo } = await getContext();
  return repo.getCatalog(false);
}
