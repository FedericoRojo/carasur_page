import { NextRequest, NextResponse } from "next/server";

import { adminErrorResponse, readJsonBody, requireAdmin } from "@/auth/admin";
import { createLine, type LineInput } from "@/services/admin-catalog-service";

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);
    const body = (await readJsonBody(request)) as unknown as LineInput;
    return NextResponse.json(await createLine(body), { status: 201 });
  } catch (error) {
    return adminErrorResponse(error, "No se pudo crear la línea.");
  }
}
