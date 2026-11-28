// Capturas de revisión (390 px y 1440 px). Uso:
//   npm run build && npx next start -p 3100 &
//   NODE_PATH=$(npm root -g) node scripts/screenshots.cjs http://localhost:3100
const { chromium } = require("playwright");
const path = require("node:path");

const BASE = process.argv[2] || "http://localhost:3100";
const OUT = path.join(__dirname, "..", "docs-screenshots");
const VIEWPORTS = [
  { name: "390", width: 390, height: 844 },
  { name: "1440", width: 1440, height: 900 },
];

(async () => {
  const browser = await chromium.launch();
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, locale: "es-PE", timezoneId: "America/Lima" });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    // Fuerza las animaciones de aparición para la captura de página completa
    await page.evaluate(() => document.querySelectorAll(".reveal").forEach((el) => el.setAttribute("data-visible", "true")));
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${OUT}/landing-${vp.name}.png`, fullPage: true });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

    await page.goto(BASE + "/app?probar=1");
    await page.waitForURL("**/app/panel");
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${OUT}/p3-panel-${vp.name}.png`, fullPage: true });

    await page.goto(BASE + "/app/retiro?id=wd-1");
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${OUT}/p4-retiro-${vp.name}.png`, fullPage: true });

    await page.goto(BASE + "/app/salvar");
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${OUT}/p5-salvar-${vp.name}.png`, fullPage: true });

    if (vp.name === "390") {
      // P5 manteniendo presionado (1.5 s)
      const hold = page.getByRole("button", { name: /Poner todo a salvo/ });
      const box = await hold.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `${OUT}/p5-manteniendo-390.png`, fullPage: true });
      await page.waitForTimeout(1800);
      await page.mouse.up();
      await page.waitForTimeout(2200);
      await page.screenshot({ path: `${OUT}/p5-listo-390.png`, fullPage: true });

      // P4 → Frenar → P6
      await page.goto(BASE + "/app?probar=1");
      await page.waitForURL("**/app/panel");
      await page.goto(BASE + "/app/retiro?id=wd-1");
      await page.getByRole("button", { name: "No fui yo, frenar" }).click();
      await page.getByRole("button", { name: "Sí, frenar" }).click();
      await page.waitForURL("**/app/recibo/**");
      await page.waitForTimeout(1000);
      await page.screenshot({ path: `${OUT}/p6-recibo-390.png`, fullPage: true });

      await page.goto(BASE + "/app/soles");
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}/p7-soles-390.png`, fullPage: true });

      await page.goto(BASE + "/app/crear");
      await page.waitForTimeout(500);
      await page.getByRole("button", { name: "Conectar Phantom" }).click();
      await page.getByRole("button", { name: "Seguir" }).click({ timeout: 5000 });
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${OUT}/o3-reglas-390.png`, fullPage: true });
      await page.getByRole("button", { name: "Seguir" }).click();
      await page.getByRole("button", { name: "Usar una de ejemplo" }).click();
      await page.getByLabel(/Nombre de la cuenta/).fill("Mi Binance");
      await page.getByRole("checkbox").check();
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${OUT}/o4-rescate-390.png`, fullPage: true });
    }
    console.log(vp.name, "overflow-x landing:", overflow, "errors:", errors.length ? errors : "none");
    await ctx.close();
  }
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
