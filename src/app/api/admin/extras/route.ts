import { NextRequest, NextResponse } from "next/server";

import { adminErrorResponse, readJsonBody, requireAdmin } from "@/auth/admin";
import { createExtra, type ExtraInput } from "@/services/admin-catalog-service";

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);
    const body = (await readJsonBody(request)) as unknown as ExtraInput;
    return NextResponse.json(await createExtra(body), { status: 201 });
  } catch (error) {
    return adminErrorResponse(error, "No se pudo crear el extra.");
  }
}
