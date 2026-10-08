import { NextRequest, NextResponse } from "next/server";

import { adminErrorResponse, readJsonBody, requireAdmin } from "@/auth/admin";
import {
  createGalleryItem,
  getAdminGallery,
  parseGalleryKind,
  type GalleryItemInput,
} from "@/services/gallery-service";

/** `GET /api/admin/gallery?kind=obra|plano`: todos los ítems (activos e inactivos) en orden. */
export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const kind = parseGalleryKind(request.nextUrl.searchParams.get("kind"));
    return NextResponse.json(await getAdminGallery(kind));
  } catch (error) {
    return adminErrorResponse(error, "No se pudo cargar la galería.");
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);
    const body = await readJsonBody(request);
    const kind = parseGalleryKind(body.kind);
    return NextResponse.json(await createGalleryItem(kind, body as unknown as GalleryItemInput), { status: 201 });
  } catch (error) {
    return adminErrorResponse(error, "No se pudo agregar a la galería.");
  }
}
