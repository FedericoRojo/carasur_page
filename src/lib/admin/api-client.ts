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
import type { GalleryEntry, GalleryKind } from "@/types/gallery";
import { compressImage } from "./compress-image";

export interface LineInput {
  name: string;
  pricePerDimension: number | null;
  /** `undefined` conserva la imagen actual; `null` la quita; `string` es la key de `uploadAdminImage`. */
  photoKey?: string | null;
  description: string | null;
  active: boolean;
}

export interface CharacteristicInput {
  title: string;
  description: string;
  active: boolean;
}

export interface OptionInput {
  characteristicId: Id;
  title: string;
  photoKey?: string | null;
  description: string;
  active: boolean;
}

export interface ExtraInput {
  title: string;
  description: string;
  photoKey?: string | null;
  price: number;
  priceType: ExtraPriceType;
  active: boolean;
}

export interface GalleryItemInput {
  title: string | null;
  description: string | null;
  areaM2: number | null;
  /** Obligatoria al crear; en un update, `undefined` conserva la imagen actual. */
  photoKey?: string;
  active: boolean;
}

async function handleResponse<T>(response: Response, defaultErrorMessage: string): Promise<T> {
  if (!response.ok) {
    let message = defaultErrorMessage;
    try {
      const data = await response.json();
      if (data && typeof data === "object" && "error" in data && typeof data.error === "string") {
        message = data.error;
      }
    } catch {
      // Use fallback error message
    }
    throw new Error(message);
  }
  return response.json() as Promise<T>;
}

export async function loginAdmin(email: string, password: string, turnstileToken: string): Promise<void> {
  const response = await fetch("/api/admin/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, turnstileToken }),
  });
  await handleResponse<unknown>(response, "No se pudo iniciar sesión.");
}

export async function logoutAdmin(): Promise<void> {
  await fetch("/api/admin/session", { method: "DELETE" });
}

export async function hasAdminSession(): Promise<boolean> {
  try {
    const response = await fetch("/api/admin/session", { cache: "no-store" });
    return response.ok;
  } catch {
    return false;
  }
}

export async function fetchAdminCatalog(): Promise<Catalog> {
  const response = await fetch("/api/admin/catalog", { cache: "no-store" });
  return handleResponse<Catalog>(response, "No se pudo cargar el catálogo.");
}

export async function createAdminLine(input: LineInput): Promise<Line> {
  const response = await fetch("/api/admin/lines", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleResponse<Line>(response, "No se pudo crear la línea.");
}

export async function updateAdminLine(id: Id, input: LineInput): Promise<Line> {
  const response = await fetch(`/api/admin/lines/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleResponse<Line>(response, "No se pudo actualizar la línea.");
}

export async function setAdminLineActive(id: Id, active: boolean): Promise<Line> {
  const response = await fetch(`/api/admin/lines/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ active }),
  });
  return handleResponse<Line>(response, "No se pudo cambiar el estado de la línea.");
}

export async function updateAdminLineRelations(
  id: Id,
  featureRelations: LineCharacteristic[],
  extraRelations: LineExtra[],
): Promise<void> {
  const response = await fetch(`/api/admin/lines/${encodeURIComponent(id)}/relations`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ featureRelations, extraRelations }),
  });
  await handleResponse<{ ok: boolean }>(response, "No se pudieron guardar las relaciones de la línea.");
}

export async function createAdminCharacteristic(input: CharacteristicInput): Promise<Characteristic> {
  const response = await fetch("/api/admin/characteristics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleResponse<Characteristic>(response, "No se pudo crear la característica.");
}

export async function updateAdminCharacteristic(id: Id, input: CharacteristicInput): Promise<Characteristic> {
  const response = await fetch(`/api/admin/characteristics/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleResponse<Characteristic>(response, "No se pudo actualizar la característica.");
}

export async function setAdminCharacteristicActive(id: Id, active: boolean): Promise<Characteristic> {
  const response = await fetch(`/api/admin/characteristics/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ active }),
  });
  return handleResponse<Characteristic>(response, "No se pudo cambiar el estado de la característica.");
}

export async function createAdminOption(input: OptionInput): Promise<Option> {
  const response = await fetch("/api/admin/options", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleResponse<Option>(response, "No se pudo crear la opción.");
}

export async function updateAdminOption(id: Id, input: OptionInput): Promise<Option> {
  const response = await fetch(`/api/admin/options/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleResponse<Option>(response, "No se pudo actualizar la opción.");
}

export async function setAdminOptionActive(id: Id, active: boolean): Promise<Option> {
  const response = await fetch(`/api/admin/options/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ active }),
  });
  return handleResponse<Option>(response, "No se pudo cambiar el estado de la opción.");
}

export async function createAdminExtra(input: ExtraInput): Promise<Extra> {
  const response = await fetch("/api/admin/extras", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleResponse<Extra>(response, "No se pudo crear el extra.");
}

export async function updateAdminExtra(id: Id, input: ExtraInput): Promise<Extra> {
  const response = await fetch(`/api/admin/extras/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleResponse<Extra>(response, "No se pudo actualizar el extra.");
}

export async function setAdminExtraActive(id: Id, active: boolean): Promise<Extra> {
  const response = await fetch(`/api/admin/extras/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ active }),
  });
  return handleResponse<Extra>(response, "No se pudo cambiar el estado del extra.");
}

export async function updateAdminSettings(input: {
  defaultLineId?: Id;
  minValue?: number;
  increment?: number;
}): Promise<SurfaceConfig & { defaultLineId: Id }> {
  const response = await fetch("/api/admin/settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleResponse<SurfaceConfig & { defaultLineId: Id }>(response, "No se pudo actualizar la configuración.");
}

export async function fetchAdminGallery(kind: GalleryKind): Promise<GalleryEntry[]> {
  const response = await fetch(`/api/admin/gallery?kind=${kind}`, { cache: "no-store" });
  return handleResponse<GalleryEntry[]>(response, "No se pudo cargar la galería.");
}

export async function createAdminGalleryItem(kind: GalleryKind, input: GalleryItemInput): Promise<GalleryEntry> {
  const response = await fetch("/api/admin/gallery", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, ...input }),
  });
  return handleResponse<GalleryEntry>(response, "No se pudo agregar a la galería.");
}

export async function updateAdminGalleryItem(id: string, input: GalleryItemInput): Promise<GalleryEntry> {
  const response = await fetch(`/api/admin/gallery/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleResponse<GalleryEntry>(response, "No se pudo actualizar el ítem.");
}

export async function setAdminGalleryItemActive(id: string, active: boolean): Promise<GalleryEntry> {
  const response = await fetch(`/api/admin/gallery/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ active }),
  });
  return handleResponse<GalleryEntry>(response, "No se pudo cambiar el estado del ítem.");
}

export async function deleteAdminGalleryItem(id: string): Promise<void> {
  const response = await fetch(`/api/admin/gallery/${encodeURIComponent(id)}`, { method: "DELETE" });
  if (response.status === 204) return;
  await handleResponse<never>(response, "No se pudo borrar el ítem.");
}

export async function reorderAdminGallery(kind: GalleryKind, ids: string[]): Promise<GalleryEntry[]> {
  const response = await fetch("/api/admin/gallery/order", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, ids }),
  });
  return handleResponse<GalleryEntry[]>(response, "No se pudo guardar el orden.");
}

export async function uploadAdminImage(file: File): Promise<{ key: string; url: string }> {
  const formData = new FormData();
  formData.append("file", await compressImage(file));
  const response = await fetch("/api/admin/uploads", {
    method: "POST",
    body: formData,
  });
  return handleResponse<{ key: string; url: string }>(response, "No se pudo subir la imagen.");
}
