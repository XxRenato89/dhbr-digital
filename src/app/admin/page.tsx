"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { KITS, formatCLP } from "@/lib/site-config";

type LeadStatus = "pendiente" | "aprobada" | "descartada";

interface LeadRecord {
  id: string;
  kit: string;
  price: number;
  ref: string;
  status: LeadStatus;
  commission: number;
  paidAt: string | null;
  createdAt: string;
}

interface PromoterRecord {
  code: string;
  name: string;
  active: boolean;
  createdAt: string;
}

interface PromoterSummary {
  ref: string;
  sales: number;
  owed: number;
  paid: number;
}

interface DashboardData {
  leads: LeadRecord[];
  commissions: Record<string, number>;
  promoters: PromoterRecord[];
  summary: PromoterSummary[];
  statusCounts: Record<LeadStatus, number>;
  storage: "postgres" | "local";
}

type StatusFilter = LeadStatus | "todas";

const STATUS_LABEL: Record<StatusFilter, string> = {
  pendiente: "Pendientes",
  aprobada: "Aprobadas",
  descartada: "Descartadas",
  todas: "Todas",
};

const inputStyle = { background: "var(--color-paper-3)", color: "var(--color-ink)" };

export default function AdminPage() {
  const [authState, setAuthState] = useState<"checking" | "login" | "ready">("checking");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [data, setData] = useState<DashboardData | null>(null);
  const [commissions, setCommissions] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("pendiente");
  const [promoterFilter, setPromoterFilter] = useState("");
  const [newCode, setNewCode] = useState("");
  const [newName, setNewName] = useState("");
  const [confirmPay, setConfirmPay] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");

  const loadDashboard = useCallback(async () => {
    const res = await fetch("/api/admin/dashboard", { cache: "no-store" });
    if (res.status === 401) {
      setAuthState("login");
      return;
    }
    if (!res.ok) {
      setNotice({ text: "No se pudo cargar el panel", error: true });
      return;
    }
    const next = (await res.json()) as DashboardData;
    setData(next);
    setCommissions(next.commissions);
    setAuthState("ready");
  }, []);

  useEffect(() => {
    setOrigin(window.location.origin);
    loadDashboard();
  }, [loadDashboard]);

  /** Ejecuta una acción del panel, muestra el resultado y recarga. */
  const run = async (key: string, url: string, method: string, body: unknown, ok?: string) => {
    setBusy(key);
    setNotice(null);
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        setNotice({ text: err.error || "Algo salió mal", error: true });
        return false;
      }
      if (ok) setNotice({ text: ok });
      await loadDashboard();
      return true;
    } finally {
      setBusy(null);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      setLoginError(err.error || "Clave incorrecta");
      return;
    }
    setPassword("");
    await loadDashboard();
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthState("login");
  };

  const handleAddPromoter = async (e: React.FormEvent) => {
    e.preventDefault();
    const done = await run("new-promoter", "/api/admin/promoters", "POST", { code: newCode, name: newName, active: true }, `Promotor ${newName.trim()} guardado`);
    if (done) {
      setNewCode("");
      setNewName("");
    }
  };

  const copyLink = async (code: string) => {
    await navigator.clipboard.writeText(`${origin}/?ref=${code}`);
    setNotice({ text: `Link de ${code} copiado` });
  };

  const promoterRows = useMemo(() => {
    if (!data) return [];
    const byRef = new Map(data.summary.map((s) => [s.ref, s]));
    const empty = (ref: string) => ({ ref, sales: 0, owed: 0, paid: 0 });
    const registered = data.promoters.map((p) => ({ promoter: p, stats: byRef.get(p.code) ?? empty(p.code) }));
    // Ventas con códigos que ya no están registrados (o DIRECTO) igual se muestran.
    const codes = new Set(data.promoters.map((p) => p.code));
    const others = data.summary.filter((s) => !codes.has(s.ref)).map((s) => ({ promoter: null, stats: s }));
    return [...registered, ...others];
  }, [data]);

  const promoterName = useMemo(() => {
    const m = new Map(data?.promoters.map((p) => [p.code, p.name]));
    return (ref: string) => (ref === "DIRECTO" ? "Venta directa" : m.get(ref) ?? ref);
  }, [data]);

  const filteredLeads = useMemo(
    () =>
      (data?.leads ?? []).filter(
        (l) => (statusFilter === "todas" || l.status === statusFilter) && (!promoterFilter || l.ref === promoterFilter)
      ),
    [data, statusFilter, promoterFilter]
  );

  if (authState === "checking") {
    return (
      <main className="min-h-dvh flex items-center justify-center p-6">
        <p className="text-sm" style={{ color: "var(--color-muted)" }}>Verificando sesión...</p>
      </main>
    );
  }

  if (authState === "login" || !data) {
    return (
      <main className="min-h-dvh flex items-center justify-center p-4">
        <form onSubmit={handleLogin} className="w-full max-w-sm rounded-3xl rim rim-gold p-6 sm:p-8 flex flex-col gap-5 surface">
          <div className="flex items-center gap-3">
            <img src="/assets/dhbr-isotipo.png" alt="" width={533} height={311} className="w-auto" style={{ height: 32 }} />
            <div>
              <p className="text-xs font-medium" style={{ color: "var(--color-accent)" }}>DHBR Digital</p>
              <h1 className="text-xl font-medium">Panel privado</h1>
            </div>
          </div>
          <label className="flex flex-col gap-2 text-sm">
            <span style={{ color: "var(--color-ink-2)" }}>Clave de administrador</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="min-h-[46px] px-4 rounded-xl rim bg-transparent text-[15px]"
              style={inputStyle}
              placeholder="Ingresa tu clave"
            />
          </label>
          {loginError && <p className="text-sm" style={{ color: "var(--color-error)" }}>{loginError}</p>}
          <button type="submit" className="btn-gold min-h-[46px] rounded-full text-sm font-medium cursor-pointer">
            Entrar al panel
          </button>
          <Link href="/" className="text-center text-xs no-underline hover:underline" style={{ color: "var(--color-muted)" }}>
            Volver a la página principal
          </Link>
        </form>
      </main>
    );
  }

  const totalOwed = data.summary.reduce((a, s) => a + s.owed, 0);
  const totalPaid = data.summary.reduce((a, s) => a + s.paid, 0);
  const activePromoters = data.promoters.filter((p) => p.active);
  const stats = [
    { label: "Solicitudes pendientes", value: String(data.statusCounts.pendiente), hint: "por revisar" },
    { label: "Ventas aprobadas", value: String(data.statusCounts.aprobada), hint: "en total" },
    { label: "Comisiones por pagar", value: formatCLP(totalOwed), hint: "a promotores", accent: true },
    { label: "Comisiones pagadas", value: formatCLP(totalPaid), hint: "historial" },
  ];

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-8 py-10 flex flex-col gap-10">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b" style={{ borderColor: "var(--color-rule)" }}>
        <div className="flex items-center gap-3">
          <img src="/assets/dhbr-isotipo.png" alt="" width={533} height={311} className="w-auto" style={{ height: 34 }} />
          <div>
            <p className="text-xs font-medium" style={{ color: "var(--color-accent)" }}>
              Base de datos: {data.storage === "postgres" ? "Neon / Vercel Postgres" : "Archivo local (.data)"}
            </p>
            <h1 className="text-2xl font-medium">Ventas y promotores</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/" className="btn-ghost rim px-4 min-h-[42px] rounded-full text-sm no-underline flex items-center">
            Ver sitio
          </Link>
          <button type="button" onClick={handleLogout} className="btn-ghost rim px-4 min-h-[42px] rounded-full text-sm cursor-pointer">
            Salir
          </button>
        </div>
      </header>

      {notice && (
        <p
          role="status"
          className="sticky top-3 z-10 px-4 py-3 rounded-2xl rim text-sm surface"
          style={{ color: notice.error ? "var(--color-error)" : "var(--color-ink)" }}
        >
          {notice.text}
        </p>
      )}

      <section aria-label="Resumen" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s) => (
          <div key={s.label} className={`p-4 rounded-2xl rim flex flex-col gap-1 ${s.accent ? "rim-gold" : ""}`} style={{ background: "var(--color-paper-2)" }}>
            <span className="text-xs" style={{ color: "var(--color-muted)" }}>{s.label}</span>
            <span className="text-2xl font-semibold tabular-nums" style={{ color: s.accent ? "var(--color-accent)" : "var(--color-ink)" }}>
              {s.value}
            </span>
            <span className="text-xs" style={{ color: "var(--color-muted)" }}>{s.hint}</span>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-medium">Promotores</h2>
          <p className="text-xs" style={{ color: "var(--color-muted)" }}>
            Cada promotor reparte su link (o un QR con ese link). Los códigos que no estén registrados y activos se guardan como venta directa.
          </p>
        </div>

        <form onSubmit={handleAddPromoter} className="flex flex-col sm:flex-row gap-2">
          <input
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nombre (ej. Juan Pérez)"
            aria-label="Nombre del promotor"
            className="flex-1 min-h-[42px] px-4 rounded-xl rim text-sm"
            style={inputStyle}
          />
          <input
            required
            value={newCode}
            onChange={(e) => setNewCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 20))}
            placeholder="Código (ej. JUAN01)"
            aria-label="Código del promotor"
            className="sm:w-48 min-h-[42px] px-4 rounded-xl rim text-sm font-mono"
            style={inputStyle}
          />
          <button type="submit" disabled={busy === "new-promoter"} className="btn-gold px-5 min-h-[42px] rounded-full text-sm font-medium cursor-pointer">
            Agregar promotor
          </button>
        </form>

        {promoterRows.length ? (
          <div className="flex flex-col gap-2.5">
            {promoterRows.map(({ promoter, stats: s }) => (
              <div
                key={s.ref}
                className="p-4 rounded-2xl rim flex flex-col md:flex-row md:items-center justify-between gap-4"
                style={{ background: "var(--color-paper-2)", opacity: promoter && !promoter.active ? 0.6 : 1 }}
              >
                <div className="flex flex-col gap-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{promoter?.name ?? promoterName(s.ref)}</span>
                    <span className="px-2.5 py-0.5 rounded-full rim rim-gold text-xs font-mono" style={{ color: "var(--color-accent)" }}>{s.ref}</span>
                    {promoter && !promoter.active && <span className="text-xs" style={{ color: "var(--color-muted)" }}>inactivo</span>}
                    {!promoter && s.ref !== "DIRECTO" && <span className="text-xs" style={{ color: "var(--color-muted)" }}>no registrado</span>}
                  </div>
                  {promoter && (
                    <button
                      type="button"
                      onClick={() => copyLink(promoter.code)}
                      className="text-left text-xs truncate cursor-pointer hover:underline"
                      style={{ color: "var(--color-ink-2)" }}
                      title="Copiar link"
                    >
                      {origin}/?ref={promoter.code} · copiar
                    </button>
                  )}
                </div>

                <dl className="grid grid-cols-3 gap-4 text-sm shrink-0">
                  <div>
                    <dt className="text-xs" style={{ color: "var(--color-muted)" }}>Ventas</dt>
                    <dd className="font-semibold tabular-nums">{s.sales}</dd>
                  </div>
                  <div>
                    <dt className="text-xs" style={{ color: "var(--color-muted)" }}>Por pagar</dt>
                    <dd className="font-semibold tabular-nums" style={{ color: s.owed ? "var(--color-accent)" : undefined }}>{formatCLP(s.owed)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs" style={{ color: "var(--color-muted)" }}>Pagado</dt>
                    <dd className="font-semibold tabular-nums">{formatCLP(s.paid)}</dd>
                  </div>
                </dl>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {s.ref !== "DIRECTO" && s.owed > 0 &&
                    (confirmPay === s.ref ? (
                      <>
                        <button
                          type="button"
                          disabled={busy === `pay-${s.ref}`}
                          onClick={async () => {
                            await run(`pay-${s.ref}`, "/api/admin/payouts", "POST", { ref: s.ref }, `Pago de ${formatCLP(s.owed)} a ${s.ref} registrado`);
                            setConfirmPay(null);
                          }}
                          className="btn-gold px-4 min-h-[38px] rounded-full text-xs font-medium cursor-pointer"
                        >
                          Confirmar pago {formatCLP(s.owed)}
                        </button>
                        <button type="button" onClick={() => setConfirmPay(null)} className="rim px-3 min-h-[38px] rounded-full text-xs cursor-pointer" style={{ color: "var(--color-muted)" }}>
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <button type="button" onClick={() => setConfirmPay(s.ref)} className="btn-gold px-4 min-h-[38px] rounded-full text-xs font-medium cursor-pointer">
                        Marcar pagado
                      </button>
                    ))}
                  {promoter && (
                    <button
                      type="button"
                      disabled={busy === `toggle-${promoter.code}`}
                      onClick={() =>
                        run(`toggle-${promoter.code}`, "/api/admin/promoters", "POST", { code: promoter.code, name: promoter.name, active: !promoter.active })
                      }
                      className="rim px-3 min-h-[38px] rounded-full text-xs cursor-pointer"
                      style={{ color: "var(--color-muted)" }}
                    >
                      {promoter.active ? "Desactivar" : "Activar"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="p-4 rounded-2xl rim text-sm" style={{ color: "var(--color-muted)" }}>
            Aún no hay promotores. Agrega el primero arriba y compártele su link.
          </p>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-medium">Solicitudes desde WhatsApp</h2>
          <p className="text-xs" style={{ color: "var(--color-muted)" }}>
            Aprueba cuando el cliente pague. Si el cliente dio el código de un promotor por WhatsApp, cámbialo aquí antes de aprobar. Se muestran las últimas 200.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(Object.keys(STATUS_LABEL) as StatusFilter[]).map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={statusFilter === f}
              onClick={() => setStatusFilter(f)}
              className={`px-4 min-h-[36px] rounded-full text-xs cursor-pointer rim ${statusFilter === f ? "rim-gold" : ""}`}
              style={{
                background: statusFilter === f ? "var(--color-paper-3)" : "transparent",
                color: statusFilter === f ? "var(--color-accent)" : "var(--color-ink-2)",
              }}
            >
              {STATUS_LABEL[f]}
              {f !== "todas" && ` (${data.statusCounts[f]})`}
            </button>
          ))}
          <select
            value={promoterFilter}
            onChange={(e) => setPromoterFilter(e.target.value)}
            aria-label="Filtrar por promotor"
            className="ml-auto min-h-[36px] px-3 rounded-full rim text-xs cursor-pointer"
            style={inputStyle}
          >
            <option value="">Todos los promotores</option>
            <option value="DIRECTO">Venta directa</option>
            {data.promoters.map((p) => (
              <option key={p.code} value={p.code}>{p.name} ({p.code})</option>
            ))}
          </select>
        </div>

        {filteredLeads.length ? (
          <div className="flex flex-col gap-2.5 text-sm">
            {filteredLeads.map((l) => {
              const locked = Boolean(l.paidAt);
              const isBusy = busy === l.id;
              const shownCommission = l.status === "aprobada" ? l.commission : commissions[l.kit] || 0;
              return (
                <div key={l.id} className="p-4 rounded-2xl rim flex flex-col sm:flex-row sm:items-center justify-between gap-3" style={{ background: "var(--color-paper-2)" }}>
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{l.kit}</span>
                      {l.price > 0 && <span className="text-xs tabular-nums" style={{ color: "var(--color-ink-2)" }}>{formatCLP(l.price)}</span>}
                      <span
                        className="px-2 py-0.5 rounded-full text-xs"
                        style={{
                          background: "var(--color-paper-3)",
                          color: l.status === "aprobada" ? "var(--color-accent)" : l.status === "descartada" ? "var(--color-muted)" : "var(--color-ink)",
                        }}
                      >
                        {locked ? "comisión pagada" : l.status}
                      </span>
                    </div>
                    <p className="text-xs" style={{ color: "var(--color-muted)" }}>
                      {new Date(l.createdAt).toLocaleString("es-CL")} · comisión {l.status === "aprobada" ? "" : "estimada "}
                      {formatCLP(shownCommission)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={l.ref}
                      disabled={locked || isBusy}
                      onChange={(e) => run(l.id, `/api/admin/leads/${encodeURIComponent(l.id)}`, "PATCH", { ref: e.target.value })}
                      aria-label="Promotor de esta venta"
                      className="min-h-[38px] px-3 rounded-full rim text-xs cursor-pointer"
                      style={inputStyle}
                    >
                      <option value="DIRECTO">Venta directa</option>
                      {activePromoters.map((p) => (
                        <option key={p.code} value={p.code}>{p.name} ({p.code})</option>
                      ))}
                      {/* Mantiene visible un código que ya no está activo. */}
                      {l.ref !== "DIRECTO" && !activePromoters.some((p) => p.code === l.ref) && <option value={l.ref}>{promoterName(l.ref)} ({l.ref})</option>}
                    </select>
                    {!locked && l.status !== "aprobada" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => run(l.id, `/api/admin/leads/${encodeURIComponent(l.id)}`, "PATCH", { status: "aprobada" })}
                        className="btn-gold px-4 min-h-[38px] rounded-full text-xs font-medium cursor-pointer"
                      >
                        Aprobar venta
                      </button>
                    )}
                    {!locked && l.status !== "descartada" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => run(l.id, `/api/admin/leads/${encodeURIComponent(l.id)}`, "PATCH", { status: "descartada" })}
                        className="rim px-4 min-h-[38px] rounded-full text-xs cursor-pointer"
                        style={{ color: "var(--color-muted)" }}
                      >
                        Descartar
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="p-4 rounded-2xl rim text-sm" style={{ color: "var(--color-muted)" }}>
            No hay solicitudes con este filtro.
          </p>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-medium">Comisión fija por kit (CLP)</h2>
            <p className="text-xs" style={{ color: "var(--color-muted)" }}>
              Un cambio solo afecta a las ventas que apruebes desde ahora; las ya aprobadas mantienen su monto.
            </p>
          </div>
          <button
            type="button"
            disabled={busy === "commissions"}
            onClick={() => run("commissions", "/api/admin/commissions", "PATCH", { commissions }, "Comisiones guardadas")}
            className="btn-gold px-5 min-h-[40px] rounded-full text-xs font-medium cursor-pointer"
          >
            {busy === "commissions" ? "Guardando..." : "Guardar comisiones"}
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {KITS.map((k) => (
            <label key={k.name} className="p-3.5 rounded-2xl rim flex flex-col gap-1 text-xs" style={{ background: "var(--color-paper-2)" }}>
              <span style={{ color: "var(--color-muted)" }}>{k.name}</span>
              <input
                type="number"
                min={0}
                step={1000}
                value={commissions[k.name] ?? k.defaultCommission}
                onChange={(e) =>
                  setCommissions((prev) => ({
                    ...prev,
                    [k.name]: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                className="w-full min-h-[36px] bg-transparent text-base font-semibold tabular-nums"
                style={{ color: "var(--color-ink)" }}
              />
            </label>
          ))}
        </div>
      </section>
    </main>
  );
}
