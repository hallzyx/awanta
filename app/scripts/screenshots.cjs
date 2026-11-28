// Capturas de revisión (390 px y 1440 px). Uso:
//   npm run build && npx next start -p 3100 &
//   NODE_PATH=$(npm root -g) node scripts/screenshots.cjs http://localhost:3100
// Landing: hace scroll por toda la página antes de cada captura completa (hay animaciones de aparición).
// App: capturas «m-» del recorrido completo en la app móvil (Inicio → Sacar → retiro en espera →
// Frenar → recibo → Movimientos; Seguridad → Poner todo a salvo; Más → Llevar a soles).
const { chromium } = require("playwright");
const path = require("node:path");

const BASE = process.argv[2] || "http://localhost:3100";
const OUT = path.join(__dirname, "..", "docs-screenshots");
const VIEWPORTS = [
  { name: "390", width: 390, height: 844, deviceScaleFactor: 2 },
  { name: "1440", width: 1440, height: 900, deviceScaleFactor: 1 },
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
      deviceScaleFactor: vp.deviceScaleFactor,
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

    // ---- App móvil (docs/design/redesign/05-app-movil.md): capturas «m-» ----
    // A 390 px se capturan a 2x (las ve una persona); a 1440 px se ve el marco de teléfono.
    const m = async (name) => {
      await page.waitForTimeout(700); // transición de 160 ms + fuentes
      await page.screenshot({ path: `${OUT}/m-${name}-${vp.name}.png` });
    };
    const tab = (name) => page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: new RegExp(`^${name}`) }).click();

    await page.goto(BASE + "/app", { waitUntil: "networkidle" });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForTimeout(1600); // la palabra se estira una vez (1.2 s)
    await m("bienvenida");

    // Inicio con el retiro de ejemplo en espera (Probar sin dinero)
    await page.goto(BASE + "/app?probar=1");
    await page.waitForURL("**/app/inicio");
    await m("inicio");

    // Recibir (pantalla completa) y volver
    await page.getByRole("link", { name: "Recibir" }).click();
    await page.waitForURL("**/app/recibir");
    await m("recibir");
    await page.getByRole("link", { name: "Inicio" }).first().click();
    await page.waitForURL("**/app/inicio");

    // Inicio → Sacar → retiro en espera (P4) → Frenar → recibo con sello
    await page.getByRole("link", { name: "Sacar" }).click();
    await page.waitForURL("**/app/sacar");
    await page.fill("#monto", "500");
    await m("sacar");
    await page.getByRole("button", { name: "Pedir retiro" }).click();
    await page.waitForURL("**/app/retiro?id=**");
    await page.waitForTimeout(6000); // se apagan algunas «a» (Modo práctica: una cada 2.5 s)
    await m("retiro");
    await page.getByRole("button", { name: "No fui yo, frenar" }).click();
    await page.getByRole("button", { name: "Sí, frenar" }).click();
    await page.waitForURL("**/app/recibo/**");
    await page.waitForTimeout(900); // el sello cae una vez
    await m("recibo");

    // Movimientos: lo que espera arriba y lo hecho con su recibo; el badge sigue en la barra
    await tab("Movimientos");
    await page.waitForURL("**/app/movimientos");
    await m("movimientos");

    // Seguridad → Poner todo a salvo (2 toques desde Inicio)
    await tab("Seguridad");
    await page.waitForURL("**/app/seguridad");
    await m("seguridad");
    await page.getByRole("link", { name: "Poner todo a salvo" }).click();
    await page.waitForURL("**/app/salvar");
    await m("salvar");
    await page.getByRole("button", { name: "Volver" }).click(); // vuelve por historial a Seguridad
    await page.waitForURL("**/app/seguridad");

    // Más y Llevar a soles (vista previa)
    await tab("Más");
    await page.waitForURL("**/app/mas");
    await m("mas");
    await page.getByRole("link", { name: /Llevar a soles/ }).click();
    await page.waitForURL("**/app/soles");
    await m("soles");

    // Inicio «todo tranquilo»: se frena el retiro de ejemplo que quedaba
    await page.goto(BASE + "/app/inicio");
    await page.getByRole("button", { name: "No fui yo, frenar" }).click();
    await page.getByRole("button", { name: "Sí, frenar" }).click();
    await page.waitForURL("**/app/recibo/**");
    await page.goto(BASE + "/app/inicio");
    await m("inicio-tranquilo");

    if (vp.name === "390") {
      // O3 reglas (onboarding, sin barra) con las «a» de cada preset
      await page.goto(BASE + "/app/crear");
      await page.waitForTimeout(500);
      await page.getByRole("button", { name: "Conectar Phantom" }).click();
      await page.getByRole("button", { name: "Seguir" }).click({ timeout: 5000 });
      await page.waitForTimeout(1600);
      await m("reglas");
    }
    console.log(vp.name, "overflow-x landing:", overflow, "errors:", errors.length ? errors : "none");
    await ctx.close();
  }
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
