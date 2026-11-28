// Capturas de la landing La Mano (390 @2x, 768, 1440) + prueba de la demo de mantener.
// Uso: npm run build && npx next start -p 3100 &
//      NODE_PATH=$(npm root -g) node scripts/landing-mano-screenshots.cjs http://localhost:3100 [carpeta]
const { chromium } = require("playwright");
const path = require("node:path");

const BASE = process.argv[2] || "http://localhost:3100";
const OUT = process.argv[3] || path.join(__dirname, "..", "docs-screenshots");
const VIEWPORTS = [
  { name: "390", width: 390, height: 844, deviceScaleFactor: 2 },
  { name: "768", width: 768, height: 1024, deviceScaleFactor: 1 },
  { name: "1440", width: 1440, height: 900, deviceScaleFactor: 1 },
];

async function settle(page) {
  // Sin desplazamiento suave: la captura de página completa sale incompleta si hay scroll animado.
  await page.addStyleTag({ content: "html{scroll-behavior:auto!important}" });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(async () => {
    const step = Math.max(200, Math.floor(window.innerHeight * 0.6));
    for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 80));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1600);
}

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: vp.deviceScaleFactor,
      locale: "es-PE",
      hasTouch: vp.width < 800,
    });
    const page = await ctx.newPage();
    page.on("pageerror", (e) => errors.push(`${vp.name} pageerror ${e.message}`));
    page.on("console", (m) => m.type() === "error" && errors.push(`${vp.name} console ${m.text()}`));
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await settle(page);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 0) errors.push(`${vp.name}: desborde horizontal de ${overflow}px`);
    // .mano recorta con overflow-x: clip; buscamos además cajas que se salgan del viewport.
    const sueltos = await page.evaluate(() =>
      [...document.querySelectorAll(".mano *")]
        .filter((el) => !el.closest(".m-hero__visual, .m-quipu__cord, .m-hold, .m-cord"))
        .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1); })
        .map((el) => el.className || el.tagName).slice(0, 8),
    );
    if (sueltos.length) errors.push(`${vp.name}: se salen del ancho: ${sueltos.join(" | ")}`);
    await page.screenshot({ path: `${OUT}/mano-landing-${vp.name}.png`, fullPage: true });
    await page.screenshot({ path: `${OUT}/mano-landing-hero-${vp.name}.png` });

    // Demo: soltar antes (cancela) y mantener 1.2 s (frena)
    const btn = page.locator(".m-hold--demo");
    await btn.scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);
    const box = await btn.boundingBox();
    await page.mouse.move(box.x + 40, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(450);
    await page.locator(".m-demo").screenshot({ path: `${OUT}/mano-landing-demo-llenando-${vp.name}.png` });
    await page.mouse.up();
    await page.waitForTimeout(400);
    const afterCancel = await page.locator(".m-demo").getAttribute("data-phase");
    await page.mouse.down();
    await page.waitForTimeout(1250);
    await page.mouse.up();
    await page.waitForTimeout(300);
    const afterHold = await page.locator(".m-demo").getAttribute("data-phase");
    await page.locator(".m-demo").screenshot({ path: `${OUT}/mano-landing-demo-frenado-${vp.name}.png` });
    // Teclado: reiniciar con el botón (foco ya está ahí), luego mantener Espacio
    await page.keyboard.press("Enter");
    await page.waitForTimeout(150);
    const focusedIsHold = await page.evaluate(() => document.activeElement?.classList.contains("m-hold--demo"));
    await page.keyboard.down(" ");
    await page.waitForTimeout(1200);
    await page.keyboard.up(" ");
    await page.waitForTimeout(200);
    const afterKey = await page.locator(".m-demo").getAttribute("data-phase");
    const live = await page.locator(".m-demo [role=status]").textContent();
    console.log(vp.name, { afterCancel, afterHold, focusedIsHold, afterKey, live, overflow });
    await ctx.close();
  }
  await browser.close();
  console.log(errors.length ? errors.join("\n") : "Sin errores de consola.");
})();
