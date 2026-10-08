import { NextRequest, NextResponse } from "next/server";

import { adminErrorResponse, readActiveBody, readJsonBody, requireAdmin } from "@/auth/admin";
import { setExtraActive, updateExtra, type ExtraInput } from "@/services/admin-catalog-service";

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const body = (await readJsonBody(request)) as unknown as ExtraInput;
    return NextResponse.json(await updateExtra(id, body));
  } catch (error) {
    return adminErrorResponse(error, "No se pudo actualizar el extra.");
  }
}

/** Activa o desactiva el extra: el cuerpo es exactamente `{ "active": boolean }`. */
export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const active = await readActiveBody(request);
    return NextResponse.json(await setExtraActive(id, active));
  } catch (error) {
    return adminErrorResponse(error, "No se pudo cambiar el estado de el extra.");
  }
}
