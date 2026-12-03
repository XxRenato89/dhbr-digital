import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { updateCommissions } from "@/lib/db";

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as { commissions?: Record<string, number> };
    if (!body.commissions || typeof body.commissions !== "object") {
      return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
    }
    const commissions = await updateCommissions(body.commissions);
    return NextResponse.json({ commissions });
  } catch (err) {
    console.error("PATCH /api/admin/commissions error:", err);
    return NextResponse.json({ error: "No se pudo actualizar" }, { status: 500 });
  }
}
