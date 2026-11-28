// Prueba de punta a punta contra DEVNET REAL con la billetera de práctica.
// Recorre: crear baúl → pedir USDC de prueba → guardar → sacar al toque → pedir retiro grande →
// frenarlo manteniendo la palma → pedir otro y enviarlo al vencer → endurecer reglas → poner a salvo →
// movimientos. Cada paso deja una captura (docs-screenshots/app-mano-devnet-*.png) y la firma de devnet.
//
// Uso (desde app/):
//   npm run build
//   PRIVATE_KEY=<clave devnet de la autoridad del mint> node scripts/e2e-devnet.cjs
// La clave se pasa SOLO como FAUCET_PRIVATE_KEY al servidor local (ruta /api/faucet). Nunca se imprime.
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const PORT = Number(process.env.E2E_PORT || 3100);
const BASE = `http://localhost:${PORT}`;
const OUT = process.env.E2E_OUT || path.join(__dirname, "..", "docs-screenshots");
const LOG = process.env.E2E_LOG || path.join(OUT, "..", "e2e-devnet-result.json");
const RPC = process.env.NEXT_PUBLIC_RPC_URL || "https://api.devnet.solana.com";
if (/mainnet|testnet/i.test(RPC)) throw new Error("Solo devnet");

const results = { inicio: new Date().toISOString(), rpc: RPC, pasos: [] };
const step = (nombre, ok, extra = {}) => {
  const r = { nombre, ok, ...extra };
  results.pasos.push(r);
  console.log(`${ok ? "OK " : "FALLÓ"} ${nombre}${extra.firma ? `  firma=${extra.firma}` : ""}${extra.detalle ? `  (${extra.detalle})` : ""}`);
};
const sigFromUrl = (u) => decodeURIComponent((u.match(/\/recibo\/([^/?#]+)/) || [])[1] || "").split(":")[0];

async function waitServer() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`${BASE}/app`);
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("El servidor no arrancó");
}

async function hold(page, ms, selector = ".ma-hold") {
  const b = await page.locator(selector).first().boundingBox();
  await page.mouse.move(b.x + 30, b.y + b.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
}

(async () => {
  const env = { ...process.env, PORT: String(PORT) };
  delete env.NEXT_PUBLIC_VAULT_MODE;
  if (process.env.PRIVATE_KEY && !process.env.FAUCET_PRIVATE_KEY) env.FAUCET_PRIVATE_KEY = process.env.PRIVATE_KEY;
  delete env.PRIVATE_KEY;
  const server = spawn("npx", ["next", "start", "-p", String(PORT)], { cwd: path.join(__dirname, ".."), env, stdio: "ignore" });
  const browser = await chromium.launch();
  try {
    await waitServer();
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: "es-PE", hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    const consoleErrors = [];
    page.on("pageerror", (e) => consoleErrors.push(e.message));
    const shot = (n) => page.screenshot({ path: path.join(OUT, `app-mano-devnet-${n}.png`) });

    // 1. Entrar con la billetera de práctica y crear el baúl
    await page.goto(`${BASE}/app`, { waitUntil: "networkidle" });
    await page.click("text=Probar sin plata real");
    await page.waitForURL(/crear/, { timeout: 30000 });
    await page.fill("#nombre", "Prueba E2E");
    await page.click('button:text-is("Seguir")');
    await page.click('button:text-is("Seguir")');
    await page.click("text=Usar una de práctica");
    await page.click('button:text-is("Seguir")');
    await page.click("text=Ahora no");
    await page.click('button:text-is("Seguir")');
    await page.click('button:text-is("Seguir")');
    await shot("01-revisar");
    const owner = await page.evaluate(() => localStorage.getItem("awanta:devnet:practica:llave") ? "ok" : "");
    await page.click('button:text-is("Crear mi baúl")');
    const done = page.locator("text=Listo, tu baúl está creado.");
    const err = page.locator(".ma-note--error, .ma-note--info[role=alert]");
    await Promise.race([done.waitFor({ timeout: 120000 }), err.first().waitFor({ timeout: 120000 })]);
    if (await done.isVisible()) {
      const href = await page.locator('a:has-text("Ver la prueba pública")').getAttribute("href").catch(() => "");
      step("Crear baúl (create_vault + cuenta de rescate)", true, { firma: (href || "").split("/tx/")[1]?.split("?")[0] });
      await shot("02-creado");
    } else {
      step("Crear baúl", false, { detalle: await err.first().innerText() });
      await shot("02-error");
      throw new Error("No se creó el baúl");
    }
    results.billetera = await page.evaluate(() => localStorage.getItem("awanta:devnet:billetera"));
    void owner;

    // 2. Pedir USDC de prueba y guardar
    await page.goto(`${BASE}/app/guardar`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=Pedir USDC de prueba", { timeout: 30000 });
    await page.click("text=Pedir USDC de prueba");
    await page.waitForSelector("#monto", { timeout: 60000 });
    step("Pedir USDC de prueba (grifo /api/faucet)", true);
    await page.fill("#monto", "100");
    await shot("03-guardar");
    await page.click('button:has-text("Guardar $100")');
    await page.waitForURL(/recibo/, { timeout: 90000 });
    step("Guardar $100 (deposit)", true, { firma: sigFromUrl(page.url()) });
    await page.waitForSelector("text=Guardado en tu baúl", { timeout: 30000 });
    await shot("04-recibo-guardado");

    // 3. Sacar al toque
    await page.goto(`${BASE}/app/sacar`, { waitUntil: "networkidle" });
    await page.waitForSelector("#monto");
    await page.fill("#monto", "20");
    await page.click('button:text-is("Seguir")');
    await page.click('button:has-text("Sacar $20")');
    await page.waitForURL(/recibo/, { timeout: 90000 });
    step("Sacar $20 al toque (withdraw_small)", true, { firma: sigFromUrl(page.url()) });

    // 4. Retiro grande → frenar con la palma
    await page.goto(`${BASE}/app/sacar`, { waitUntil: "networkidle" });
    await page.waitForSelector("#monto");
    await page.fill("#monto", "50");
    await page.click('button:text-is("Seguir")');
    await page.click('button:text-is("Revisar")');
    await page.click('button:text-is("Pedir retiro")');
    await page.waitForURL(/retiro\?id=/, { timeout: 90000 });
    await page.waitForSelector(".ma-hold", { timeout: 30000 });
    step("Pedir retiro grande $50 (request_withdrawal)", true, { detalle: decodeURIComponent(page.url().split("id=")[1].split("&")[0]) });
    await page.waitForTimeout(1500);
    await shot("05-retiro-esperando");
    await hold(page, 1300);
    await page.waitForURL(/recibo/, { timeout: 90000 });
    step("Frenar manteniendo la palma (cancel_withdrawal)", true, { firma: sigFromUrl(page.url()) });
    await page.waitForSelector("text=Retiro frenado", { timeout: 30000 });
    await shot("06-recibo-frenado");

    // 5. Otro retiro → esperar → enviar
    await page.goto(`${BASE}/app/sacar`, { waitUntil: "networkidle" });
    await page.waitForSelector("#monto");
    await page.fill("#monto", "40");
    await page.click('button:text-is("Seguir")');
    await page.click('button:text-is("Revisar")');
    await page.click('button:text-is("Pedir retiro")');
    await page.waitForURL(/retiro\?id=/, { timeout: 90000 });
    step("Pedir retiro grande $40", true);
    await page.waitForSelector('button:has-text("Enviar ahora")', { timeout: 120000 });
    await shot("07-retiro-vencido");
    let sent = false;
    for (let i = 0; i < 4 && !sent; i++) {
      await page.click('button:has-text("Enviar ahora")');
      try {
        await page.waitForURL(/recibo/, { timeout: 60000 });
        sent = true;
      } catch {
        await page.waitForTimeout(8000); // reloj de la cadena unos segundos atrás
      }
    }
    step("Enviar retiro vencido (execute_withdrawal)", sent, sent ? { firma: sigFromUrl(page.url()) } : { detalle: "no se pudo enviar" });

    // 6. Endurecer reglas
    await page.goto(`${BASE}/app/reglas`, { waitUntil: "networkidle" });
    await page.waitForSelector(".ma-dial__seg");
    await page.click('.ma-dial__seg >> text=Estricto');
    await page.click('button:has-text("Cambiar a Estricto ahora")');
    await page.click('button:text-is("Endurecer ahora")');
    await page.waitForSelector("text=Listo: tus reglas son más estrictas.", { timeout: 90000 });
    step("Endurecer a Estricto (tighten_config)", true);
    await shot("08-reglas");

    // 7. Aflojar (pide cambio con espera)
    await page.click('.ma-dial__seg >> text=Equilibrado');
    await page.click('button:has-text("Pedir cambio a Equilibrado")');
    await page.click('button:text-is("Pedir el cambio")');
    await page.waitForSelector("text=Cambios esperando", { timeout: 90000 });
    step("Pedir aflojar a Equilibrado (request_config_change)", true);
    await shot("09-cambio-esperando");

    // 8. Poner a salvo
    await page.goto(`${BASE}/app/salvar`, { waitUntil: "networkidle" });
    await page.waitForSelector(".ma-hold", { timeout: 30000 });
    await shot("10-salvar");
    await hold(page, 3300);
    await page.waitForSelector("text=Listo. Tu plata está a salvo.", { timeout: 90000 });
    await page.click("text=Ver recibo");
    await page.waitForURL(/recibo/);
    step("Poner a salvo (secure_all)", true, { firma: sigFromUrl(page.url()) });
    await page.waitForSelector("text=Todo está a salvo", { timeout: 30000 });
    await shot("11-recibo-a-salvo");

    // 9. Movimientos leídos de los eventos del programa
    await page.goto(`${BASE}/app/movimientos`, { waitUntil: "networkidle" });
    await page.waitForSelector(".ma-list .ma-item", { timeout: 60000 });
    await page.waitForTimeout(3000);
    const filas = await page.locator(".ma-list .ma-item").count();
    step("Movimientos desde eventos on-chain", filas >= 6, { detalle: `${filas} movimientos` });
    await page.screenshot({ path: path.join(OUT, "app-mano-devnet-12-movimientos.png"), fullPage: true });

    // 10. Inicio final
    await page.goto(`${BASE}/app/inicio`, { waitUntil: "networkidle" });
    await page.waitForTimeout(3000);
    await shot("13-inicio");
    results.erroresConsola = consoleErrors;
  } catch (e) {
    step("Error inesperado", false, { detalle: String(e.message || e).split("\n")[0] });
  } finally {
    results.fin = new Date().toISOString();
    fs.writeFileSync(LOG, JSON.stringify(results, null, 2));
    await browser.close();
    server.kill();
  }
})();
