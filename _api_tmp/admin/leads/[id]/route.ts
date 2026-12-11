import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { LeadLockedError, LeadStatus, isActivePromoter, updateLead } from "@/lib/db";
import { cleanRef } from "@/lib/site-config";

const VALID_STATUSES = new Set<LeadStatus>(["pendiente", "aprobada", "descartada"]);

export function generateStaticParams() {
  return [];
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const { id } = await context.params;
  const body = (await req.json().catch(() => ({}))) as { status?: unknown; ref?: unknown };
  const changes: { status?: LeadStatus; ref?: string } = {};

  if (body.status !== undefined) {
    if (typeof body.status !== "string" || !VALID_STATUSES.has(body.status as LeadStatus)) {
      return NextResponse.json({ error: "Estado inválido" }, { status: 400 });
    }
    changes.status = body.status as LeadStatus;
  }
  if (body.ref !== undefined) {
    const ref = cleanRef(typeof body.ref === "string" ? body.ref : "");
    if (ref !== "DIRECTO" && !(await isActivePromoter(ref))) {
      return NextResponse.json({ error: "Promotor no registrado o inactivo" }, { status: 400 });
    }
    changes.ref = ref;
  }
  if (!changes.status && !changes.ref) {
    return NextResponse.json({ error: "Nada que actualizar" }, { status: 400 });
  }

  try {
    const updated = await updateLead(id, changes);
    if (!updated) {
      return NextResponse.json({ error: "Solicitud no encontrada" }, { status: 404 });
    }
    return NextResponse.json({ lead: updated });
  } catch (err) {
    if (err instanceof LeadLockedError) {
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    console.error("PATCH /api/admin/leads error:", err);
    return NextResponse.json({ error: "No se pudo actualizar" }, { status: 500 });
  }
}
