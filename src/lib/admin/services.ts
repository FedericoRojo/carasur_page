import type { Catalog, Characteristic, Extra, Line, Option } from "@/lib/cotizador/types";

import { MOCK_ADMIN_CATALOG } from "./mock-data";

export const MOCK_ADMIN_CREDENTIALS = {
  email: "admin@carasur.com",
  password: "carasur",
} as const;

const SESSION_KEY = "carasur-admin-session";

export function getAdminCatalog(): Catalog {
  return MOCK_ADMIN_CATALOG;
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
