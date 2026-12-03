// Prueba cada botón y enlace de la landing de DHBR. node buttons_check.mjs <url> <perfil>
const puppeteer = (await import("puppeteer-core")).default;
const [url, perfil, phone = "56962519933"] = process.argv.slice(2);
const b = await puppeteer.launch({ headless: "new", executablePath: "C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe", userDataDir: perfil });
const w = (ms) => new Promise((r) => setTimeout(r, ms));
const res = [];
const ok = (name, pass, detail = "") => res.push(`${pass ? "OK  " : "FALLA"} ${name}${detail ? " | " + detail : ""}`);

const p = await b.newPage();
await p.setViewport({ width: 1440, height: 900 });
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
const leads = [];
p.on("request", (r) => { if (r.url().includes("/api/leads")) leads.push(r.postData()); });
await p.goto(url, { waitUntil: "networkidle2" });
await w(1200);

// 1. Enlaces internos (#ancla): cada destino existe.
const anchors = await p.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].map((a) => ({ text: a.textContent.trim().slice(0, 30), href: a.getAttribute("href"), exists: !!document.querySelector(a.getAttribute("href")) })));
for (const a of anchors) ok(`ancla "${a.text}" -> ${a.href}`, a.exists);

// 2. Enlaces externos y de contacto.
const ext = await p.evaluate(() => [...document.querySelectorAll('a[href^="http"], a[href^="mailto:"], a[href^="tel:"]')].map((a) => ({ text: (a.getAttribute("aria-label") || a.textContent).trim().slice(0, 40), href: a.href, blank: a.target === "_blank", rel: a.rel })));
for (const e of ext) {
  const safe = !e.blank || /noopener/.test(e.rel);
  ok(`externo "${e.text}"`, safe, e.href);
}

// 3. Botones que abren el aviso de WhatsApp (hero, barra superior, kits, footer).
async function clickAndCheck(selectorFn, name, expectKit) {
  await p.evaluate(() => { const c = [...document.querySelectorAll('button[aria-label="Cerrar aviso"]')]; c.forEach((x) => x.click()); });
  await w(200);
  const before = leads.length;
  const clicked = await p.evaluate(selectorFn);
  if (!clicked) return ok(name, false, "no se encontró el botón");
  await w(1500);
  const toast = await p.evaluate(() => { const s = document.querySelector('[role="status"]'); if (!s) return null; const a = s.querySelector('a[href*="wa.me"]'); return { text: s.textContent.replace(/\s+/g, " ").slice(0, 140), href: a ? a.href : null }; });
  const pass = !!toast && !!toast.href && toast.href.includes(`wa.me/${phone}`) && (!expectKit || decodeURIComponent(toast.href).includes(expectKit)) && leads.length > before;
  ok(name, pass, toast ? decodeURIComponent(toast.href || "sin enlace") : "sin aviso");
}
const byText = (t) => `(() => { const el = [...document.querySelectorAll("button, a")].find((e) => e.textContent.trim().replace(/\\s+/g, " ") === ${JSON.stringify(t)} && e.offsetParent); if (!el) return false; el.scrollIntoView({ block: "center" }); el.click(); return true; })()`;
await clickAndCheck(byText("Cotizar ahora"), 'barra: "Cotizar ahora"', "Consulta general");
await clickAndCheck(`(() => { const el = document.querySelector("#inicio button"); if (!el) return false; el.click(); return true; })()`, 'hero: "Cotizar por WhatsApp"', "Consulta general");
for (const kit of ["Kit Básico", "Kit Intermedio", "Kit Full", "Full + Tienda Online"]) {
  await clickAndCheck(`(() => { const art = [...document.querySelectorAll("#kits article")].find((a) => a.querySelector("h3")?.textContent.trim() === ${JSON.stringify(kit)}); const bt = art && art.querySelector("button"); if (!bt) return false; bt.scrollIntoView({ block: "center" }); bt.click(); return true; })()`, `kit "${kit}": Elegir`, kit);
}
await clickAndCheck(`(() => { const el = document.querySelector("footer button"); if (!el) return false; el.scrollIntoView({ block: "center" }); el.click(); return true; })()`, 'footer: "Cotizar por WhatsApp"', "Consulta general");

// 4. "Ver los 4 Kits" baja a los kits.
await p.evaluate(() => scrollTo(0, 0)); await w(600);
await p.evaluate(() => [...document.querySelectorAll("a")].find((a) => a.textContent.includes("Ver los 4 Kits")).click());
await w(1500);
const kitsTop = await p.evaluate(() => Math.round(document.getElementById("kits").getBoundingClientRect().top));
ok('hero: "Ver los 4 Kits" baja a Kits', Math.abs(kitsTop) < 200, `kits queda a ${kitsTop}px`);

// 5. Preguntas: cada una abre y cierra.
const faqCount = await p.evaluate(() => document.querySelectorAll("#preguntas button[aria-expanded]").length);
for (let i = 0; i < faqCount; i++) {
  const st = await p.evaluate(async (i) => { const bt = document.querySelectorAll("#preguntas button[aria-expanded]")[i]; bt.scrollIntoView({ block: "center" }); bt.click(); await new Promise((r) => setTimeout(r, 400)); const open = bt.getAttribute("aria-expanded"); bt.click(); await new Promise((r) => setTimeout(r, 400)); return { q: bt.textContent.trim().slice(0, 40), open, closed: bt.getAttribute("aria-expanded") }; }, i);
  ok(`pregunta "${st.q}"`, st.open === "true" && st.closed === "false");
}

// 6. Código de vendedor por URL (?ref=) aparece y viaja en el mensaje.
const p2 = await b.newPage();
await p2.setViewport({ width: 1440, height: 900 });
await p2.goto(url + "?ref=VEND01", { waitUntil: "networkidle2" }); await w(1000);
const pill = await p2.evaluate(() => document.body.textContent.includes("Código de vendedor: VEND01"));
await p2.evaluate(() => document.querySelector("#inicio button").click()); await w(1500);
const href2 = await p2.evaluate(() => document.querySelector('[role="status"] a[href*="wa.me"]')?.href || "");
ok("código de vendedor ?ref=VEND01 (píldora y mensaje)", pill && decodeURIComponent(href2).includes("VEND01"), decodeURIComponent(href2));
await p2.evaluate(() => document.querySelector('button[aria-label="Quitar código"]')?.click()); await w(400);
ok("quitar código de vendedor", await p2.evaluate(() => !document.querySelector('button[aria-label="Quitar código"]')));

// 7. Teléfono: menú abre, enlaces llevan a su sección y lo cierran.
const m = await b.newPage();
await m.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await m.goto(url, { waitUntil: "networkidle2" }); await w(1000);
const items = await m.evaluate(async () => {
  const out = [];
  const toggle = () => document.querySelector('button[aria-controls="mobile-menu"]');
  const n = (() => { toggle().click(); return null; })();
  await new Promise((r) => setTimeout(r, 300));
  const links = [...document.querySelectorAll("#mobile-menu a")].map((a) => a.getAttribute("href"));
  for (const href of links) {
    if (!document.getElementById("mobile-menu")) { toggle().click(); await new Promise((r) => setTimeout(r, 300)); }
    document.querySelector(`#mobile-menu a[href="${href}"]`).click();
    await new Promise((r) => setTimeout(r, 900));
    out.push({ href, closed: !document.getElementById("mobile-menu"), target: !!document.querySelector(href) });
  }
  return out;
});
for (const it of items) ok(`menú móvil -> ${it.href}`, it.closed && it.target);

ok("errores de JavaScript en la página", errors.length === 0, errors.join(" / "));
console.log(res.join("\n"));
await b.close();
