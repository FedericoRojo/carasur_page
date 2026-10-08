import { NextRequest, NextResponse } from "next/server";

import { adminErrorResponse, readJsonBody, requireAdmin } from "@/auth/admin";
import { updateLineRelations } from "@/services/admin-catalog-service";
import type { LineCharacteristic, LineExtra } from "@/lib/cotizador/types";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const body = (await readJsonBody(request)) as {
      featureRelations?: LineCharacteristic[];
      extraRelations?: LineExtra[];
    };
    await updateLineRelations(id, body.featureRelations ?? [], body.extraRelations ?? []);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return adminErrorResponse(error, "No se pudieron actualizar las relaciones de la línea.");
  }
}
