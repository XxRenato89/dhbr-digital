import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { markPromoterPaid } from "@/lib/db";
import { cleanRef } from "@/lib/site-config";

/** Marca como pagadas todas las comisiones pendientes de un promotor. */
export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const body = (await req.json().catch(() => ({}))) as { ref?: unknown };
  const ref = cleanRef(typeof body.ref === "string" ? body.ref : "");
  if (!ref || ref === "DIRECTO") {
    return NextResponse.json({ error: "Promotor inválido" }, { status: 400 });
  }
  try {
    const count = await markPromoterPaid(ref);
    return NextResponse.json({ count });
  } catch (err) {
    console.error("POST /api/admin/payouts error:", err);
    return NextResponse.json({ error: "No se pudo registrar el pago" }, { status: 500 });
  }
}
