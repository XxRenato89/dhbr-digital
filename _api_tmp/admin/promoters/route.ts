import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { savePromoter } from "@/lib/db";

/** Crea o actualiza un promotor (nombre / activo). */
export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const body = (await req.json().catch(() => ({}))) as { code?: unknown; name?: unknown; active?: unknown };
  if (typeof body.code !== "string" || typeof body.name !== "string") {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }
  try {
    const promoter = await savePromoter({ code: body.code, name: body.name, active: body.active !== false });
    return NextResponse.json({ promoter });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "Código inválido" || msg === "Falta el nombre") {
      return NextResponse.json({ error: msg }, { status: 400 });
    }
    console.error("POST /api/admin/promoters error:", err);
    return NextResponse.json({ error: "No se pudo guardar" }, { status: 500 });
  }
}
