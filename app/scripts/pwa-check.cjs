// Comprueba la PWA en un `next start` local: manifest, service worker y página sin conexión.
// Uso: node scripts/pwa-check.cjs http://localhost:3100
const { chromium } = require("playwright");
const BASE = process.argv[2] || "http://localhost:3100";

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/app`, { waitUntil: "networkidle" });
  const manifest = await page.evaluate(async () => {
    const href = document.querySelector('link[rel="manifest"]')?.getAttribute("href");
    const m = href ? await (await fetch(href)).json() : null;
    return m && { start_url: m.start_url, display: m.display, theme: m.theme_color, icons: m.icons.map((i) => `${i.sizes}:${i.purpose}`) };
  });
  const sw = await page.evaluate(async () => {
    const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(() => r(null), 8000))]);
    return reg ? reg.active?.scriptURL : null;
  });
  // Sin conexión: una navegación nueva debe mostrar la página offline, y /api nunca se cachea.
  await page.reload({ waitUntil: "networkidle" });
  const cached = await page.evaluate(async () => {
    const keys = await caches.keys();
    const urls = [];
    for (const k of keys) for (const r of await (await caches.open(k)).keys()) urls.push(new URL(r.url).pathname);
    return urls;
  });
  await ctx.setOffline(true);
  await page.goto(`${BASE}/app/inicio`).catch(() => {});
  const offlineTitle = await page.title();
  await page.screenshot({ path: process.argv[3] || "pwa-offline.png" });
  console.log(JSON.stringify({ manifest, sw, offlineTitle, cachedApiOrHtml: cached.filter((u) => u.startsWith("/api") || u.startsWith("/app")), cachedCount: cached.length }, null, 2));
  await browser.close();
})();
