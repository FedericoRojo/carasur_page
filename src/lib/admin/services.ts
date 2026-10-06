import type { Catalog, Characteristic, Extra, Id, Line, LineCharacteristic, LineExtra, Option } from "@/lib/cotizador/types";

import { MOCK_ADMIN_CATALOG } from "./mock-data";

export const MOCK_ADMIN_CREDENTIALS = {
  email: "admin@carasur.com",
  password: "carasur",
} as const;

const SESSION_KEY = "carasur-admin-session";
export const ADMIN_CATALOG_STORAGE_KEY = "carasur-admin-catalog";

export function getAdminCatalog(): Catalog {
  if (typeof window === "undefined") return MOCK_ADMIN_CATALOG;
  const stored = window.localStorage.getItem(ADMIN_CATALOG_STORAGE_KEY);
  if (!stored) {
    persistCatalog(MOCK_ADMIN_CATALOG);
    return MOCK_ADMIN_CATALOG;
  }
  try {
    return JSON.parse(stored) as Catalog;
  } catch (error) {
    console.error("No se pudo leer el catálogo mock persistido.", error);
    persistCatalog(MOCK_ADMIN_CATALOG);
    return MOCK_ADMIN_CATALOG;
  }
}

export function getAdminLines(): Line[] {
  return getAdminCatalog().lines;
}

export function getAdminCharacteristics(): Characteristic[] {
  return getAdminCatalog().characteristics;
}

export function getAdminOptions(): Option[] {
  return getAdminCatalog().options;
}

export function getAdminExtras(): Extra[] {
  return getAdminCatalog().extras;
}

export function getAdminCatalogForCotizador(): Catalog {
  const catalog = getAdminCatalog();
  const lines = catalog.lines.filter((line) => line.active);
  const characteristics = catalog.characteristics.filter((item) => item.active);
  const options = catalog.options.filter((item) => item.active);
  const extras = catalog.extras.filter((item) => item.active);
  const optionIds = new Set(options.map((item) => item.id));
  const extraIds = new Set(extras.map((item) => item.id));
  return {
    ...catalog,
    lines,
    characteristics,
    options,
    extras,
    lineCharacteristics: catalog.lineCharacteristics.filter((item) => optionIds.has(item.includedOptionId)),
    lineExtras: catalog.lineExtras.filter((item) => extraIds.has(item.extraId)),
  };
}

export function createLine(input: Omit<Line, "id">): Line {
  const catalog = getAdminCatalog();
  const line = { ...input, id: `line-${crypto.randomUUID()}` };
  persistCatalog({ ...catalog, lines: [...catalog.lines, line] });
  return line;
}

export function updateLine(id: Id, input: Omit<Line, "id">): Line {
  const catalog = getAdminCatalog();
  const line = catalog.lines.find((item) => item.id === id);
  if (!line) throw new Error("La línea no existe.");
  const updated = { ...input, id };
  persistCatalog({ ...catalog, lines: catalog.lines.map((item) => (item.id === id ? updated : item)) });
  return updated;
}

export function setLineActive(id: Id, active: boolean): void {
  const catalog = getAdminCatalog();
  if (!catalog.lines.some((line) => line.id === id)) throw new Error("La línea no existe.");
  persistCatalog({ ...catalog, lines: catalog.lines.map((line) => (line.id === id ? { ...line, active } : line)) });
}

export function updateLineCharacteristics(lineId: Id, relations: LineCharacteristic[]): void {
  const catalog = getAdminCatalog();
  persistCatalog({
    ...catalog,
    lineCharacteristics: [...catalog.lineCharacteristics.filter((relation) => relation.lineId !== lineId), ...relations],
  });
}

export function updateLineExtras(lineId: Id, relations: LineExtra[]): void {
  const catalog = getAdminCatalog();
  persistCatalog({ ...catalog, lineExtras: [...catalog.lineExtras.filter((relation) => relation.lineId !== lineId), ...relations] });
}

export function createCharacteristic(input: Omit<Characteristic, "id">): Characteristic {
  const catalog = getAdminCatalog();
  const characteristic = { ...input, id: `characteristic-${crypto.randomUUID()}` };
  persistCatalog({ ...catalog, characteristics: [...catalog.characteristics, characteristic] });
  return characteristic;
}

export function updateCharacteristic(id: Id, input: Omit<Characteristic, "id">): Characteristic {
  const catalog = getAdminCatalog();
  if (!catalog.characteristics.some((item) => item.id === id)) throw new Error("La característica no existe.");
  const updated = { ...input, id };
  persistCatalog({ ...catalog, characteristics: catalog.characteristics.map((item) => (item.id === id ? updated : item)) });
  return updated;
}

export function setCharacteristicActive(id: Id, active: boolean): void {
  const catalog = getAdminCatalog();
  if (!catalog.characteristics.some((item) => item.id === id)) throw new Error("La característica no existe.");
  persistCatalog({ ...catalog, characteristics: catalog.characteristics.map((item) => (item.id === id ? { ...item, active } : item)) });
}

export function createOption(input: Omit<Option, "id">): Option {
  const catalog = getAdminCatalog();
  const option = { ...input, id: `option-${crypto.randomUUID()}` };
  persistCatalog({ ...catalog, options: [...catalog.options, option] });
  return option;
}

export function updateOption(id: Id, input: Omit<Option, "id">): Option {
  const catalog = getAdminCatalog();
  if (!catalog.options.some((item) => item.id === id)) throw new Error("La opción no existe.");
  const updated = { ...input, id };
  persistCatalog({ ...catalog, options: catalog.options.map((item) => (item.id === id ? updated : item)) });
  return updated;
}

export function setOptionActive(id: Id, active: boolean): void {
  const catalog = getAdminCatalog();
  if (!catalog.options.some((item) => item.id === id)) throw new Error("La opción no existe.");
  persistCatalog({ ...catalog, options: catalog.options.map((item) => (item.id === id ? { ...item, active } : item)) });
}

export function createExtra(input: Omit<Extra, "id">): Extra {
  const catalog = getAdminCatalog();
  const extra = { ...input, id: `extra-${crypto.randomUUID()}` };
  persistCatalog({ ...catalog, extras: [...catalog.extras, extra] });
  return extra;
}

export function updateExtra(id: Id, input: Omit<Extra, "id">): Extra {
  const catalog = getAdminCatalog();
  if (!catalog.extras.some((item) => item.id === id)) throw new Error("El extra no existe.");
  const updated = { ...input, id };
  persistCatalog({ ...catalog, extras: catalog.extras.map((item) => (item.id === id ? updated : item)) });
  return updated;
}

export function setExtraActive(id: Id, active: boolean): void {
  const catalog = getAdminCatalog();
  if (!catalog.extras.some((item) => item.id === id)) throw new Error("El extra no existe.");
  persistCatalog({ ...catalog, extras: catalog.extras.map((item) => (item.id === id ? { ...item, active } : item)) });
}

export function updateSurfaceConfig(input: Catalog["surfaceConfig"]): void {
  const catalog = getAdminCatalog();
  persistCatalog({ ...catalog, surfaceConfig: input });
}

export function persistCatalog(catalog: Catalog): void {
  if (typeof window !== "undefined") window.localStorage.setItem(ADMIN_CATALOG_STORAGE_KEY, JSON.stringify(catalog));
}

export function authenticateAdmin(email: string, password: string): boolean {
  if (typeof window === "undefined") return false;
  const valid = email.trim().toLowerCase() === MOCK_ADMIN_CREDENTIALS.email && password === MOCK_ADMIN_CREDENTIALS.password;
  if (valid) window.localStorage.setItem(SESSION_KEY, "authenticated");
  return valid;
}

export function hasAdminSession(): boolean {
  return typeof window !== "undefined" && window.localStorage.getItem(SESSION_KEY) === "authenticated";
}

export function clearAdminSession(): void {
  if (typeof window !== "undefined") window.localStorage.removeItem(SESSION_KEY);
}
