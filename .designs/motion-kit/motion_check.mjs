// Revisa el movimiento de una página: capturas a lo largo del scroll y chequeos de accesibilidad.
// node motion_check.mjs <url> <carpeta>   (requiere puppeteer-core; el navegador va en BROWSER o se usa Brave)
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { mkdirSync } from "node:fs";

const [url, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const puppeteer = (await import("puppeteer-core")).default;
// Perfil temporal propio: no toca el Brave del usuario (sesiones, WhatsApp Web).
const browser = await puppeteer.launch({ headless: "new", executablePath: process.env.BROWSER || "C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe", userDataDir: join(out, ".perfil"), args: ["--no-first-run"] });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const hidden = (page) => page.evaluate(() =>
  [...document.querySelectorAll("[data-reveal]")].filter((el) => getComputedStyle(el).opacity === "0").length);

// 1. Movimiento normal en escritorio.
const page = await browser.newPage();
await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
await page.setViewport({ width: 1440, height: 900 });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.goto(url, { waitUntil: "networkidle2" });
await wait(1500);
await page.screenshot({ path: join(out, "1_hero.png") });
const total = await page.evaluate(() => document.querySelectorAll("[data-reveal]").length);
console.log("elementos con aparición:", total, "| ocultos al cargar (bajo el pliegue):", await hidden(page));
const ids = await page.evaluate(() => [...document.querySelectorAll("main section[id]")].map((s) => s.id));
for (const [i, id] of ids.entries()) {
  await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: "start" }), id);
  await wait(250);
  await page.screenshot({ path: join(out, `${i + 2}_${id}_entrando.png`) });
  await wait(1300);
  await page.screenshot({ path: join(out, `${i + 2}_${id}.png`) });
}
const st = await page.evaluate(() => ({
  progress: getComputedStyle(document.documentElement).getPropertyValue("--progress"),
  navCompacta: document.querySelector("header").classList.contains("is-scrolled"),
}));
console.log("tras bajar:", JSON.stringify(st));
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await wait(1500);
console.log("ocultos tras recorrer toda la página:", await hidden(page));
// Luz en tarjeta: mover el mouse sobre una tarjeta del portafolio.
const card = await page.$(".spot");
if (card) {
  await card.evaluate((e) => e.scrollIntoView({ block: "center" }));
  await wait(1200);
  const box = await card.boundingBox();
  await page.mouse.move(box.x + 60, box.y + 60);
  await wait(500);
  await card.screenshot({ path: join(out, "luz_cursor.png") }); // boundingBox es relativo a la ventana: no usarlo como clip
}
console.log("errores de consola:", errors.length ? errors : "ninguno");

// 2. Reducir movimiento: todo visible de inmediato.
const p2 = await browser.newPage();
await p2.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
await p2.setViewport({ width: 1440, height: 900 });
await p2.goto(url, { waitUntil: "networkidle2" });
await wait(800);
console.log("reducir movimiento, ocultos:", await hidden(p2));

// 3. Sin JavaScript: el HTML del servidor debe verse completo.
const p3 = await browser.newPage();
await p3.setJavaScriptEnabled(false);
await p3.setViewport({ width: 1440, height: 900 });
await p3.goto(url, { waitUntil: "networkidle2" });
console.log("sin JS, ocultos:", await hidden(p3));

// 4. Teléfono.
const p4 = await browser.newPage();
await p4.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
await p4.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await p4.goto(url, { waitUntil: "networkidle2" });
await wait(1500);
await p4.screenshot({ path: join(out, "9_telefono_hero.png") });
await p4.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
await wait(1500);
await p4.screenshot({ path: join(out, "telefono_mitad.png") });
await browser.close();
