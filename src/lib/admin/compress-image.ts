const MAX_DIMENSION = 2000;
const SKIP_BELOW_BYTES = 400 * 1024;
const WEBP_QUALITY = 0.85;

/**
 * Achica la imagen en el navegador antes de subirla: lado mayor de hasta 2000 px y WebP.
 * Las fotos de celular (4–10 MB) quedan en unos cientos de KB, lo que ahorra espacio en R2
 * y peso en la landing (las imágenes se sirven sin optimizador). Si el navegador no puede
 * convertir, o el resultado no es más liviano, se sube el archivo original.
 */
export async function compressImage(file: File): Promise<File> {
  if (typeof createImageBitmap !== "function" || typeof document === "undefined") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size <= SKIP_BELOW_BYTES) {
      bitmap.close();
      return file;
    }

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", WEBP_QUALITY));
    // Safari viejo devuelve PNG en vez de WebP: en ese caso conviene el original.
    if (!blob || blob.type !== "image/webp" || blob.size >= file.size) return file;
    return new File([blob], `${file.name.replace(/\.[^.]+$/, "") || "imagen"}.webp`, { type: "image/webp" });
  } catch {
    return file;
  }
}
