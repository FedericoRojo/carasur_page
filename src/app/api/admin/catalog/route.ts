import { NextRequest, NextResponse } from "next/server";

import { adminErrorResponse, requireAdmin } from "@/auth/admin";
import { getAdminCatalog } from "@/services/admin-catalog-service";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    return NextResponse.json(await getAdminCatalog());
  } catch (error) {
    return adminErrorResponse(error, "No se pudo cargar el catálogo.");
  }
}
