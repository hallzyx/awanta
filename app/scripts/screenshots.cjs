// Capturas de revisión (390 px y 1440 px). Uso:
//   npm run build && npx next start -p 3100 &
//   NODE_PATH=$(npm root -g) node scripts/screenshots.cjs http://localhost:3100
// Hace scroll por toda la página antes de cada captura completa (hay animaciones de aparición).
const { chromium } = require("playwright");
const path = require("node:path");

const BASE = process.argv[2] || "http://localhost:3100";
const OUT = path.join(__dirname, "..", "docs-screenshots");
const VIEWPORTS = [
  { name: "390", width: 390, height: 844 },
  { name: "1440", width: 1440, height: 900 },
];

async function settle(page) {
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(async () => {
    const step = Math.max(200, Math.floor(window.innerHeight * 0.6));
    for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 90));
    }
    document.querySelectorAll(".reveal").forEach((el) => el.setAttribute("data-visible", "true"));
    window.scrollTo(0, 0);
  });
  // Entradas de una vez (wincha 1.2 s + desfases): se espera al estado final.
  await page.waitForTimeout(2600);
  // La captura de página completa de Chromium no repinta capas con clip-path animado que
  // quedaron fuera de pantalla: se fija el estado final (el mismo que ve quien hace scroll).
  await page.addStyleTag({ content: ".dibuja,.pop,.fila{animation:none!important;opacity:1!important;clip-path:none!important}" });
}

(async () => {
  const browser = await chromium.launch();
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      locale: "es-PE",
      timezoneId: "America/Lima",
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    const shot = (name, full = true) => page.screenshot({ path: `${OUT}/${name}-${vp.name}.png`, fullPage: full });

    // ---- Landing ----
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await settle(page);
    await page.waitForTimeout(1200); // el estirón de entrada dura 1.2 s
    await shot("landing-hero", false);
    await shot("landing");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

    // Estados del estirón: 20 USDC («Awanta.») y Estricto (72 «a»)
    await page.getByRole("button", { name: "20 USDC" }).click();
    await page.waitForTimeout(700);
    await shot("landing-chico", false);
    await page.getByRole("button", { name: "1,500 USDC" }).click();
    await page.getByRole("button", { name: "Estricto" }).click();
    await page.waitForTimeout(1300);
    await shot("landing-estricto", false);

    // Diálogo del sábado: frenar
    await page.getByRole("button", { name: "No fui yo, frenar" }).click();
    await page.waitForTimeout(1800); // la wincha se corta, el pin cae y el sello cae una vez
    await page.locator("#sabado").screenshot({ path: `${OUT}/landing-frenado-${vp.name}.png` });

    // ---- P1 ----
    await page.goto(BASE + "/app", { waitUntil: "networkidle" });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: "networkidle" });
    await settle(page);
    await page.waitForTimeout(1200);
    await shot("p1-bienvenida");

    // ---- P3 ----
    await page.goto(BASE + "/app?probar=1");
    await page.waitForURL("**/app/panel");
    await settle(page);
    await shot("p3-panel");

    // ---- P4 ----
    await page.goto(BASE + "/app/retiro?id=wd-1");
    await settle(page);
    await page.waitForTimeout(8000); // deja que se apaguen algunas «a» (Modo práctica: una cada 2.5 s)
    await shot("p4-retiro");

    // ---- P5 ----
    await page.goto(BASE + "/app/salvar");
    await settle(page);
    await shot("p5-salvar");

    // ---- P4 → Frenar → P6 ----
    await page.goto(BASE + "/app/retiro?id=wd-1");
    await page.getByRole("button", { name: "No fui yo, frenar" }).click();
    await page.getByRole("button", { name: "Sí, frenar" }).click();
    await page.waitForURL("**/app/recibo/**");
    await settle(page);
    await shot("p6-recibo");

    if (vp.name === "390") {
      // P5 manteniendo presionado y listo
      await page.goto(BASE + "/app/salvar");
      await settle(page);
      const hold = page.getByRole("button", { name: /Poner todo a salvo/ });
      const box = await hold.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(3300);
      await page.mouse.up();
      await page.waitForTimeout(2200);
      await shot("p5-listo");

      // P2 (O3 reglas) con las «a» de cada preset
      await page.goto(BASE + "/app/crear");
      await page.waitForTimeout(500);
      await page.getByRole("button", { name: "Conectar Phantom" }).click();
      await page.getByRole("button", { name: "Seguir" }).click({ timeout: 5000 });
      await settle(page);
      await shot("p2-reglas");

      await page.goto(BASE + "/app/soles");
      await settle(page);
      await shot("p7-soles");
    }
    console.log(vp.name, "overflow-x landing:", overflow, "errors:", errors.length ? errors : "none");
    await ctx.close();
  }
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
