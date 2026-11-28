// Capturas de la app La Mano con el simulador (deterministas): 390 @2x, 768 y 1440.
// Uso: NEXT_DIST_DIR=.next-mock NEXT_PUBLIC_VAULT_MODE=mock npm run build
//      NEXT_DIST_DIR=.next-mock npx next start -p 3200 &
//      node scripts/app-mano-screenshots.cjs http://localhost:3200 [carpeta] [filtro]
const { chromium } = require("playwright");
const path = require("node:path");

const BASE = process.argv[2] || "http://localhost:3200";
const OUT = process.argv[3] || path.join(__dirname, "..", "docs-screenshots");
const ONLY = process.argv[4] || "";
const VIEWPORTS = [
  { name: "390", width: 390, height: 844, deviceScaleFactor: 2, mobile: true },
  { name: "768", width: 768, height: 1024, deviceScaleFactor: 1, mobile: false },
  { name: "1440", width: 1440, height: 900, deviceScaleFactor: 1, mobile: false },
];

async function settle(page, full) {
  await page.evaluate(() => document.fonts.ready);
  if (full) {
    await page.evaluate(async () => {
      const step = Math.max(200, Math.floor(window.innerHeight * 0.6));
      for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);
    });
  }
  await page.waitForTimeout(700);
}

// Cada escena: nombre, ruta y preparación opcional. `seed` carga el baúl de ejemplo.
const SCENES = [
  { name: "bienvenida", url: "/app", fresh: true },
  { name: "crear-1-nombre", url: "/app/crear", connect: true },
  {
    name: "crear-2-reglas",
    url: "/app/crear",
    connect: true,
    prep: async (p) => {
      await p.fill("#nombre", "Camila");
      await p.click('button:text-is("Seguir")');
    },
  },
  {
    name: "crear-3-rescate",
    url: "/app/crear",
    connect: true,
    prep: async (p) => {
      await p.fill("#nombre", "Camila");
      await p.click('button:text-is("Seguir")');
      await p.click('button:text-is("Seguir")');
      await p.click('button:text-is("Seguir")');
    },
  },
  { name: "inicio", url: "/app/inicio", seed: true, full: true },
  { name: "acciones", url: "/app/inicio", seed: true, mobileOnly: true, prep: async (p) => p.click(".ma-tab--palm") },
  { name: "retiro", url: "/app/retiro?id=wd-demo-1", seed: true },
  {
    name: "retiro-manteniendo",
    url: "/app/retiro?id=wd-demo-1",
    seed: true,
    shotNow: true,
    prep: async (p) => {
      const b = await p.locator(".ma-hold").first().boundingBox();
      await p.mouse.move(b.x + 30, b.y + b.height / 2);
      await p.mouse.down();
      await p.waitForTimeout(500);
    },
  },
  { name: "sacar", url: "/app/sacar", seed: true, prep: async (p) => p.fill("#monto", "500") },
  {
    name: "sacar-confirmar",
    url: "/app/sacar",
    seed: true,
    prep: async (p) => {
      await p.fill("#monto", "20");
      await p.click('button:text-is("Seguir")');
    },
  },
  { name: "guardar", url: "/app/guardar", seed: true, prep: async (p) => p.fill("#monto", "100") },
  { name: "salvar", url: "/app/salvar", seed: true, full: true },
  { name: "movimientos", url: "/app/movimientos", seed: true, full: true },
  { name: "reglas", url: "/app/reglas", seed: true, full: true },
  { name: "reglas-aflojar", url: "/app/reglas", seed: true, full: true, prep: async (p) => p.click(".ma-dial__seg >> text=Tranquilo") },
  { name: "cuenta", url: "/app/cuenta", seed: true, full: true },
  { name: "recibo", url: "/app/movimientos", seed: true, prep: async (p) => { await p.click(".ma-item >> nth=1"); await p.waitForURL(/recibo/); } , full: true},
  { name: "ayuda", url: "/app/ayuda", seed: true, full: true },
  { name: "soles", url: "/app/soles", seed: true, full: true },
];

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  for (const vp of VIEWPORTS) {
    for (const s of SCENES) {
      if (ONLY && !s.name.includes(ONLY)) continue;
      if (s.mobileOnly && !vp.mobile) continue;
      const ctx = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: vp.deviceScaleFactor,
        locale: "es-PE",
        hasTouch: vp.mobile,
        isMobile: vp.mobile,
      });
      const page = await ctx.newPage();
      page.on("pageerror", (e) => errors.push(`${vp.name} ${s.name}: ${e.message}`));
      page.on("console", (m) => m.type() === "error" && errors.push(`${vp.name} ${s.name} console: ${m.text()}`));
      if (s.seed) {
        await page.goto(`${BASE}/app/inicio?demo=1`, { waitUntil: "networkidle" });
        await page.waitForSelector(".ma-amount--xl", { timeout: 15000 });
      } else if (s.connect) {
        await page.goto(`${BASE}/app`, { waitUntil: "networkidle" });
        await page.click("text=Probar sin plata real");
        await page.waitForURL(/crear/);
      }
      if (s.url !== "/app/inicio" || !s.seed) await page.goto(`${BASE}${s.url}`, { waitUntil: "networkidle" });
      await page.waitForTimeout(900);
      if (s.prep) await s.prep(page);
      if (!s.shotNow) await settle(page, s.full);
      const file = path.join(OUT, `app-mano-${s.name}-${vp.name}.png`);
      await page.screenshot({ path: file, fullPage: Boolean(s.full) });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (overflow > 0) errors.push(`${vp.name} ${s.name}: desborde horizontal ${overflow}px`);
      console.log("ok", path.basename(file));
      await ctx.close();
    }
  }
  await browser.close();
  if (errors.length) {
    console.log("\nAvisos:\n" + errors.join("\n"));
  }
})();
