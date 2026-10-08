import { NextRequest, NextResponse } from "next/server";

import { adminErrorResponse, requireAdmin } from "@/auth/admin";
import { getCloudflareBindings } from "@/db/env";
import { CatalogError } from "@/services/catalog-errors";
import { uploadImage } from "@/services/media-service";

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);
    const bindings = await getCloudflareBindings();
    if (!bindings?.BUCKET) return NextResponse.json({ error: "El almacenamiento R2 no está disponible." }, { status: 503 });

    const file = (await request.formData()).get("file");
    if (!(file instanceof File)) throw new CatalogError(400, "Debe enviarse un archivo.");
    return NextResponse.json(await uploadImage(bindings, file), { status: 201 });
  } catch (error) {
    return adminErrorResponse(error, "No se pudo subir la imagen.");
  }
}
