/** Reglas de validación de imágenes del catálogo. Sin dependencias de runtime: se usa en rutas y servicios. */

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const IMAGE_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const PHOTO_KEY_PATTERN = /^catalog\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/;

export class UploadError extends Error {
  constructor(public readonly status: 400 | 413 | 415, message: string) {
    super(message);
  }
}

/** Valida MIME, extensión del nombre original y tamaño. Devuelve la extensión que se usará en la key. */
export function validateImageFile(file: { name: string; type: string; size: number }): string {
  const extension = IMAGE_EXTENSIONS[file.type];
  if (!extension) throw new UploadError(415, "El formato debe ser JPG, PNG o WebP.");

  const nameExtension = file.name.includes(".") ? file.name.split(".").pop()!.toLowerCase() : "";
  const allowedNames = extension === "jpg" ? ["jpg", "jpeg"] : [extension];
  if (!allowedNames.includes(nameExtension)) {
    throw new UploadError(415, "La extensión del archivo no coincide con su formato.");
  }
  if (file.name.length > 200) throw new UploadError(400, "El nombre del archivo es demasiado largo.");
  if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
    throw new UploadError(413, "La imagen debe pesar entre 1 byte y 5 MB.");
  }
  return extension;
}

export function createPhotoKey(extension: string): string {
  return `catalog/${crypto.randomUUID()}.${extension}`;
}

/** `true` si la key tiene el formato que genera `createPhotoKey` (nunca URLs ni Data URLs). */
export function isPhotoKey(value: string): boolean {
  return PHOTO_KEY_PATTERN.test(value);
}
