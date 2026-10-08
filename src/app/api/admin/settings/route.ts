import { NextRequest, NextResponse } from "next/server";

import { adminErrorResponse, readJsonBody, requireAdmin } from "@/auth/admin";
import { updateSettings } from "@/services/admin-catalog-service";
import type { Id } from "@/lib/cotizador/types";

export async function PUT(request: NextRequest) {
  try {
    await requireAdmin(request);
    const body = (await readJsonBody(request)) as { defaultLineId?: Id; minValue?: number; increment?: number };
    return NextResponse.json(await updateSettings(body));
  } catch (error) {
    return adminErrorResponse(error, "No se pudo actualizar la configuración.");
  }
}
