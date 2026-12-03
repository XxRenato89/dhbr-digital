const puppeteer = (await import("puppeteer-core")).default;
const [url, out] = process.argv.slice(2);
const b = await puppeteer.launch({ headless: "new", executablePath: "C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe", userDataDir: out + "/.perfil" });
const p = await b.newPage(); await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]); await p.setViewport({ width: 1440, height: 900 });
await p.goto(url, { waitUntil: "networkidle2" });
const H = await p.evaluate(() => document.body.scrollHeight);
for (let y = 0, i = 0; y < H; y += 900, i++) { await p.evaluate(y => scrollTo(0, y), y); await new Promise(r => setTimeout(r, 1600)); await p.screenshot({ path: `${out}/s${String(i).padStart(2, "0")}.png` }); }
console.log("alto", H); await b.close();
