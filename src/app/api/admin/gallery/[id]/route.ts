import { NextRequest, NextResponse } from "next/server";

import { adminErrorResponse, readActiveBody, readJsonBody, requireAdmin } from "@/auth/admin";
import {
  deleteGalleryItem,
  setGalleryItemActive,
  updateGalleryItem,
  type GalleryItemInput,
} from "@/services/gallery-service";

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const body = (await readJsonBody(request)) as unknown as GalleryItemInput;
    return NextResponse.json(await updateGalleryItem(id, body));
  } catch (error) {
    return adminErrorResponse(error, "No se pudo actualizar el ítem de la galería.");
  }
}

/** Muestra u oculta el ítem: el cuerpo es exactamente `{ "active": boolean }`. */
export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const active = await readActiveBody(request);
    return NextResponse.json(await setGalleryItemActive(id, active));
  } catch (error) {
    return adminErrorResponse(error, "No se pudo cambiar el estado del ítem de la galería.");
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    await deleteGalleryItem(id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return adminErrorResponse(error, "No se pudo borrar el ítem de la galería.");
  }
}
