import { NextRequest, NextResponse } from "next/server";

import { adminErrorResponse, readJsonBody, requireAdmin } from "@/auth/admin";
import { parseGalleryKind, reorderGallery } from "@/services/gallery-service";

/** `PUT /api/admin/gallery/order` con `{ kind, ids }`: `ids` es la galería completa en el orden nuevo. */
export async function PUT(request: NextRequest) {
  try {
    await requireAdmin(request);
    const body = await readJsonBody(request);
    return NextResponse.json(await reorderGallery(parseGalleryKind(body.kind), body.ids));
  } catch (error) {
    return adminErrorResponse(error, "No se pudo guardar el orden de la galería.");
  }
}
