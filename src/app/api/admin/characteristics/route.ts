import { NextRequest, NextResponse } from "next/server";

import { adminErrorResponse, readJsonBody, requireAdmin } from "@/auth/admin";
import { createCharacteristic, type CharacteristicInput } from "@/services/admin-catalog-service";

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);
    const body = (await readJsonBody(request)) as unknown as CharacteristicInput;
    return NextResponse.json(await createCharacteristic(body), { status: 201 });
  } catch (error) {
    return adminErrorResponse(error, "No se pudo crear la característica.");
  }
}
