import { NextResponse } from "next/server";
import { createLead } from "@/lib/db";
import { cleanRef, KITS, VALID_KITS } from "@/lib/site-config";

// Límite por IP: 8 solicitudes cada 10 minutos.
// shortcut: memoria del proceso; en Vercel cada instancia lleva su cuenta. Si llega spam, pasar a Upstash/Neon.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 8;
const hits = new Map<string, number[]>();

function tooMany(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  if (tooMany(ip)) {
    return NextResponse.json({ error: "Demasiadas solicitudes. Intenta en unos minutos." }, { status: 429 });
  }
  try {
    const body = (await req.json()) as { kit?: unknown; ref?: unknown };
    const kit = typeof body.kit === "string" ? body.kit.trim() : "";
    if (!VALID_KITS.has(kit)) {
      return NextResponse.json({ error: "Kit inválido" }, { status: 400 });
    }
    const found = KITS.find((k) => k.name === kit);
    const price = found ? found.price : 0;
    const ref = cleanRef(typeof body.ref === "string" ? body.ref : "");
    const lead = await createLead({ kit, price, ref });
    return NextResponse.json({ lead }, { status: 201 });
  } catch (err) {
    console.error("POST /api/leads error:", err);
    return NextResponse.json({ error: "No se pudo registrar la solicitud" }, { status: 500 });
  }
}
