import { neon } from "@neondatabase/serverless";
import fs from "node:fs/promises";
import path from "node:path";
import { DEFAULT_COMMISSIONS, KITS, cleanRef } from "./site-config";

export type LeadStatus = "pendiente" | "aprobada" | "descartada";

export interface LeadRecord {
  id: string;
  kit: string;
  price: number;
  ref: string;
  status: LeadStatus;
  /** Comisión congelada al aprobar; 0 si no está aprobada. */
  commission: number;
  paidAt: string | null;
  createdAt: string;
}

export interface PromoterRecord {
  code: string;
  name: string;
  active: boolean;
  createdAt: string;
}

export interface PromoterSummary {
  ref: string;
  sales: number;
  owed: number;
  paid: number;
}

export interface DashboardData {
  leads: LeadRecord[];
  commissions: Record<string, number>;
  promoters: PromoterRecord[];
  summary: PromoterSummary[];
  statusCounts: Record<LeadStatus, number>;
  storage: "postgres" | "local";
}

interface LocalDbShape {
  commissions: Record<string, number>;
  leads: LeadRecord[];
  promoters: PromoterRecord[];
}

const LOCAL_DB_PATH = path.join(process.cwd(), ".data", "dhbr-db.json");
const LEADS_LIST_LIMIT = 200;

function getDatabaseUrl(): string {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
}

let schemaInitialized = false;

async function getSql() {
  const sql = neon(getDatabaseUrl());
  if (schemaInitialized) return sql;
  await sql`
    CREATE TABLE IF NOT EXISTS dhbr_commissions (
      kit TEXT PRIMARY KEY,
      amount INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS dhbr_leads (
      id TEXT PRIMARY KEY,
      kit TEXT NOT NULL,
      price INTEGER NOT NULL DEFAULT 0,
      ref TEXT NOT NULL DEFAULT 'DIRECTO',
      status TEXT NOT NULL DEFAULT 'pendiente' CHECK (status IN ('pendiente', 'aprobada', 'descartada')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS dhbr_promoters (
      code TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  for (const k of KITS) {
    await sql`
      INSERT INTO dhbr_commissions (kit, amount)
      VALUES (${k.name}, ${k.defaultCommission})
      ON CONFLICT (kit) DO NOTHING
    `;
  }
  // Migración: comisión congelada y fecha de pago. El relleno solo corre la primera vez.
  const hasCommission = await sql`
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'dhbr_leads' AND column_name = 'commission'
  `;
  if (!hasCommission.length) {
    await sql`ALTER TABLE dhbr_leads ADD COLUMN IF NOT EXISTS commission INTEGER NOT NULL DEFAULT 0`;
    await sql`ALTER TABLE dhbr_leads ADD COLUMN IF NOT EXISTS paid_at TIMESTAMPTZ`;
    await sql`
      UPDATE dhbr_leads l SET commission = c.amount
      FROM dhbr_commissions c
      WHERE l.kit = c.kit AND l.status = 'aprobada'
    `;
  }
  schemaInitialized = true;
  return sql;
}

function toLead(r: Record<string, unknown>): LeadRecord {
  return {
    id: String(r.id),
    kit: String(r.kit),
    price: Number(r.price),
    ref: String(r.ref),
    status: r.status as LeadStatus,
    commission: Number(r.commission || 0),
    paidAt: r.paid_at ? new Date(String(r.paid_at)).toISOString() : null,
    createdAt: new Date(String(r.created_at)).toISOString(),
  };
}

function toPromoter(r: Record<string, unknown>): PromoterRecord {
  return {
    code: String(r.code),
    name: String(r.name),
    active: Boolean(r.active),
    createdAt: new Date(String(r.created_at)).toISOString(),
  };
}

async function readLocalDb(): Promise<LocalDbShape> {
  try {
    const raw = await fs.readFile(LOCAL_DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalDbShape>;
    const commissions = { ...DEFAULT_COMMISSIONS, ...(parsed.commissions || {}) };
    const leads = (Array.isArray(parsed.leads) ? parsed.leads : []).map((l) => ({
      ...l,
      commission: l.commission ?? (l.status === "aprobada" ? commissions[l.kit] || 0 : 0),
      paidAt: l.paidAt ?? null,
    }));
    return { commissions, leads, promoters: Array.isArray(parsed.promoters) ? parsed.promoters : [] };
  } catch {
    return { commissions: { ...DEFAULT_COMMISSIONS }, leads: [], promoters: [] };
  }
}

async function writeLocalDb(data: LocalDbShape): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_DB_PATH), { recursive: true });
  await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(data, null, 2), "utf8");
}

export function isUsingPostgres(): boolean {
  return Boolean(getDatabaseUrl());
}

export async function isActivePromoter(code: string): Promise<boolean> {
  if (!code || code === "DIRECTO") return false;
  if (isUsingPostgres()) {
    const sql = await getSql();
    const rows = await sql`SELECT 1 FROM dhbr_promoters WHERE code = ${code} AND active`;
    return rows.length > 0;
  }
  const db = await readLocalDb();
  return db.promoters.some((p) => p.code === code && p.active);
}

export async function createLead(input: {
  kit: string;
  price: number;
  ref: string;
}): Promise<LeadRecord> {
  const id = `L${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  // Códigos no registrados (errores de tipeo, inventados) cuentan como venta directa.
  const ref = (await isActivePromoter(input.ref)) ? input.ref : "DIRECTO";

  if (isUsingPostgres()) {
    const sql = await getSql();
    const rows = await sql`
      INSERT INTO dhbr_leads (id, kit, price, ref, status)
      VALUES (${id}, ${input.kit}, ${input.price}, ${ref}, 'pendiente')
      RETURNING *
    `;
    return toLead(rows[0]);
  }

  const db = await readLocalDb();
  const record: LeadRecord = {
    id,
    kit: input.kit,
    price: input.price,
    ref,
    status: "pendiente",
    commission: 0,
    paidAt: null,
    createdAt: new Date().toISOString(),
  };
  db.leads.unshift(record);
  await writeLocalDb(db);
  return record;
}

function summarize(leads: LeadRecord[]): PromoterSummary[] {
  const map: Record<string, PromoterSummary> = {};
  for (const l of leads) {
    if (l.status !== "aprobada") continue;
    map[l.ref] ??= { ref: l.ref, sales: 0, owed: 0, paid: 0 };
    map[l.ref].sales += 1;
    if (l.paidAt) map[l.ref].paid += l.commission;
    else map[l.ref].owed += l.commission;
  }
  return Object.values(map).sort((a, b) => b.owed - a.owed);
}

export async function getDashboardData(): Promise<DashboardData> {
  const statusCounts: Record<LeadStatus, number> = { pendiente: 0, aprobada: 0, descartada: 0 };

  if (isUsingPostgres()) {
    const sql = await getSql();
    const [leadRows, commRows, promoterRows, summaryRows, countRows] = await Promise.all([
      sql`SELECT * FROM dhbr_leads ORDER BY created_at DESC LIMIT ${LEADS_LIST_LIMIT}`,
      sql`SELECT kit, amount FROM dhbr_commissions`,
      sql`SELECT * FROM dhbr_promoters ORDER BY created_at`,
      // Totales sobre todas las ventas, no solo las listadas.
      sql`
        SELECT ref,
          COUNT(*)::int AS sales,
          COALESCE(SUM(commission) FILTER (WHERE paid_at IS NULL), 0)::int AS owed,
          COALESCE(SUM(commission) FILTER (WHERE paid_at IS NOT NULL), 0)::int AS paid
        FROM dhbr_leads WHERE status = 'aprobada'
        GROUP BY ref ORDER BY owed DESC
      `,
      sql`SELECT status, COUNT(*)::int AS n FROM dhbr_leads GROUP BY status`,
    ]);
    const commissions: Record<string, number> = { ...DEFAULT_COMMISSIONS };
    for (const row of commRows) commissions[String(row.kit)] = Number(row.amount);
    for (const row of countRows) statusCounts[row.status as LeadStatus] = Number(row.n);
    return {
      leads: leadRows.map(toLead),
      commissions,
      promoters: promoterRows.map(toPromoter),
      summary: summaryRows.map((r) => ({
        ref: String(r.ref),
        sales: Number(r.sales),
        owed: Number(r.owed),
        paid: Number(r.paid),
      })),
      statusCounts,
      storage: "postgres",
    };
  }

  const db = await readLocalDb();
  for (const l of db.leads) statusCounts[l.status] += 1;
  return {
    leads: db.leads.slice(0, LEADS_LIST_LIMIT),
    commissions: db.commissions,
    promoters: db.promoters,
    summary: summarize(db.leads),
    statusCounts,
    storage: "local",
  };
}

export class LeadLockedError extends Error {}

/** Cambia estado y/o promotor. Una venta ya pagada no puede cambiar de estado ni de promotor. */
export async function updateLead(
  id: string,
  changes: { status?: LeadStatus; ref?: string }
): Promise<LeadRecord | null> {
  if (isUsingPostgres()) {
    const sql = await getSql();
    const [current] = await sql`SELECT * FROM dhbr_leads WHERE id = ${id}`;
    if (!current) return null;
    const lead = toLead(current);
    const next = applyChanges(lead, changes, await getRate(lead.kit));
    const rows = await sql`
      UPDATE dhbr_leads SET status = ${next.status}, ref = ${next.ref}, commission = ${next.commission}
      WHERE id = ${id}
      RETURNING *
    `;
    return toLead(rows[0]);
  }

  const db = await readLocalDb();
  const idx = db.leads.findIndex((l) => l.id === id);
  if (idx === -1) return null;
  db.leads[idx] = applyChanges(db.leads[idx], changes, db.commissions[db.leads[idx].kit] || 0);
  await writeLocalDb(db);
  return db.leads[idx];
}

function applyChanges(
  lead: LeadRecord,
  changes: { status?: LeadStatus; ref?: string },
  rate: number
): LeadRecord {
  if (lead.paidAt) throw new LeadLockedError("La comisión de esta venta ya fue pagada");
  const status = changes.status ?? lead.status;
  // Se congela la tarifa al aprobar; reaprobar no la recalcula.
  const commission = status !== "aprobada" ? 0 : lead.status === "aprobada" ? lead.commission : rate;
  return { ...lead, status, ref: changes.ref ?? lead.ref, commission };
}

async function getRate(kit: string): Promise<number> {
  const sql = await getSql();
  const rows = await sql`SELECT amount FROM dhbr_commissions WHERE kit = ${kit}`;
  return rows.length ? Number(rows[0].amount) : 0;
}

/** Marca como pagadas todas las comisiones pendientes de un promotor. Devuelve cuántas ventas. */
export async function markPromoterPaid(ref: string): Promise<number> {
  if (isUsingPostgres()) {
    const sql = await getSql();
    const rows = await sql`
      UPDATE dhbr_leads SET paid_at = NOW()
      WHERE ref = ${ref} AND status = 'aprobada' AND paid_at IS NULL
      RETURNING id
    `;
    return rows.length;
  }
  const db = await readLocalDb();
  const now = new Date().toISOString();
  let n = 0;
  for (const l of db.leads) {
    if (l.ref === ref && l.status === "aprobada" && !l.paidAt) {
      l.paidAt = now;
      n++;
    }
  }
  await writeLocalDb(db);
  return n;
}

export async function savePromoter(input: {
  code: string;
  name: string;
  active: boolean;
}): Promise<PromoterRecord> {
  const code = cleanRef(input.code);
  const name = input.name.trim().slice(0, 60);
  if (!code || code === "DIRECTO") throw new Error("Código inválido");
  if (!name) throw new Error("Falta el nombre");

  if (isUsingPostgres()) {
    const sql = await getSql();
    const rows = await sql`
      INSERT INTO dhbr_promoters (code, name, active)
      VALUES (${code}, ${name}, ${input.active})
      ON CONFLICT (code) DO UPDATE SET name = ${name}, active = ${input.active}
      RETURNING *
    `;
    return toPromoter(rows[0]);
  }

  const db = await readLocalDb();
  const existing = db.promoters.find((p) => p.code === code);
  if (existing) {
    existing.name = name;
    existing.active = input.active;
    await writeLocalDb(db);
    return existing;
  }
  const record = { code, name, active: input.active, createdAt: new Date().toISOString() };
  db.promoters.push(record);
  await writeLocalDb(db);
  return record;
}

export async function updateCommissions(
  updates: Record<string, number>
): Promise<Record<string, number>> {
  const clean: Record<string, number> = {};
  for (const k of KITS) {
    if (typeof updates[k.name] === "number" && Number.isFinite(updates[k.name])) {
      clean[k.name] = Math.max(0, Math.round(updates[k.name]));
    }
  }

  if (isUsingPostgres()) {
    const sql = await getSql();
    for (const [kit, amount] of Object.entries(clean)) {
      await sql`
        INSERT INTO dhbr_commissions (kit, amount, updated_at)
        VALUES (${kit}, ${amount}, NOW())
        ON CONFLICT (kit) DO UPDATE SET amount = ${amount}, updated_at = NOW()
      `;
    }
    const { commissions } = await getDashboardData();
    return commissions;
  }

  const db = await readLocalDb();
  db.commissions = { ...db.commissions, ...clean };
  await writeLocalDb(db);
  return db.commissions;
}
