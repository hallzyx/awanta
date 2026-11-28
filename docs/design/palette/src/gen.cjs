// Generador de maquetas de paleta (fase de exploración). Escribe docs/design/palette/palette-{a,b,c}.html
const fs = require('fs');
const path = require('path');
const OUT = '/home/user/awanta/docs/design/palette';
const P = require('./palettes.cjs');

const FONTS = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&family=Figtree:wght@400..800&family=IBM+Plex+Mono:wght@400;600;700&display=swap';

function aaa(n, from, to) {
  // la cola de la palabra: n «a» que se achican y cambian de color (decorativo)
  const h = s => s.replace('#', '').match(/../g).map(x => parseInt(x, 16));
  const a = h(from), b = h(to);
  let out = '';
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const c = a.map((v, k) => Math.round(v + (b[k] - v) * t));
    const fs = (1 - t * 0.42).toFixed(3);
    out += `<span style="color:rgb(${c.join(',')});font-size:${fs}em">a</span>`;
  }
  return out;
}

const icon = {
  baul: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 9a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="currentColor"/><rect x="3" y="10" width="18" height="2.2" fill="var(--logo-band)"/><rect x="10" y="9" width="4" height="5" rx="1" fill="var(--logo-band)"/></svg>`,
  reloj: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  mano: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-6.5a1.5 1.5 0 0 1 3 0V11m0-5a1.5 1.5 0 0 1 3 0v7.5m0-4a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1a7 7 0 0 1-5.6-2.8L3.6 15.5a1.6 1.6 0 0 1 2.5-2L8 15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  check: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  candado: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10" fill="none" stroke="currentColor" stroke-width="2"/></svg>`,
  recibir: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 4v12m0 0l-5-5m5 5l5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  sacar: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 20V8m0 0l-5 5m5-5l5 5M5 4h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  soles: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 8h13l-3-3M20 16H7l3 3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  persona: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="8" r="3.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 20a7 7 0 0 1 14 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
};

function wincha(n, cls = '') {
  let t = '';
  for (let i = 0; i <= n; i++) t += `<i class="${i % 6 === 0 ? 'alta' : ''}"></i>`;
  return `<span class="wincha ${cls}" aria-hidden="true">${t}</span>`;
}

function phoneHome(p) {
  return `
<figure class="tel" aria-label="Inicio con saldo">
  <div class="tel-bar"><span>9:41</span><span class="pill-prac">● Modo práctica</span></div>
  <div class="home-top">
    <p class="home-hola">Hola, Camila</p>
    <p class="home-lbl">En tu baúl</p>
    <p class="home-saldo">2,480 <small>USDC</small></p>
    <p class="home-sub">dólares digitales</p>
    <div class="home-hoy">
      <div><span class="k">Puedes sacar hoy</span><b>30 USDC</b></div>
      <div><span class="k">Si alguien entra hoy, arriesga</span><b>máx. 30 USDC</b></div>
    </div>
    ${p.homeDeco || ''}
  </div>
  <div class="acciones">
    <button class="acc"><span class="acc-ic">${icon.recibir}</span>Recibir</button>
    <button class="acc"><span class="acc-ic">${icon.sacar}</span>Sacar</button>
    <button class="acc"><span class="acc-ic">${icon.soles}</span>Llevar a soles</button>
  </div>
  <div class="filas">
    <div class="fila espera"><span class="f-ic">${icon.reloj}</span><div><b>1,500 USDC a Mi Binance</b><span>Espera · sale en 23 h 41 min</span></div></div>
    <div class="fila ok"><span class="f-ic">${icon.check}</span><div><b>Alertas activas</b><span>Te avisamos por Telegram</span></div></div>
    <div class="fila neutra"><span class="f-ic">${icon.persona}</span><div><b>Rosa, tu contadora</b><span>Solo puede frenar, nunca sacar</span></div></div>
  </div>
</figure>`;
}

function phoneEspera(p) {
  return `
<figure class="tel tel-espera" aria-label="Retiro en espera">
  <div class="tel-bar"><span>‹ Mi baúl</span><span class="pill-prac">● Modo práctica</span></div>
  <div class="esp-body">
    <span class="pill-espera">${icon.reloj} Retiro en espera</span>
    <p class="esp-monto">1,500 USDC</p>
    <p class="esp-dest">a <b>Mi Binance</b> (…7Kq2)</p>
    <div class="esp-card">
      <span class="esp-k">Sale en</span>
      <p class="esp-cuenta">23 h 41 min</p>
      <p class="esp-aaa" aria-hidden="true">${aaa(16, p.aaaFrom, p.aaaTo)}<span class="gast">${'a'.repeat(4)}</span></p>
      <p class="esp-cuando">Mañana sábado, 6:00 p. m.</p>
    </div>
    <p class="esp-nota">${icon.candado} Mientras espera, tu plata sigue en tu baúl.</p>
    <p class="esp-peor">Lo peor que puede pasar hoy: <b>máx. 30 USDC</b></p>
    <button class="btn-frenar"><span class="frenar-ic">${icon.mano}</span>No fui yo, frenar</button>
    <button class="btn-sec">Fui yo, todo bien</button>
    <a class="esp-link">¿Algo más raro? Poner todo a salvo</a>
  </div>
</figure>`;
}

function phoneRecibo(p) {
  return `
<figure class="tel tel-recibo" aria-label="Recibo con sello FRENADO">
  <div class="tel-bar"><span>‹ Recibos</span><span class="pill-prac">● Modo práctica</span></div>
  <div class="rec-wrap">
    <div class="recibo">
      <div class="rec-head"><span class="rec-check">${icon.check}</span><div><b>Retiro frenado</b><span>Tu plata sigue en tu baúl</span></div></div>
      <dl>
        <div><dt>Monto</dt><dd>1,500.00 USDC</dd></div>
        <div><dt>Iba a</dt><dd>Mi Binance (…7Kq2)</dd></div>
        <div><dt>Frenado</dt><dd>27 nov 2026 · 9:41 p. m.</dd></div>
        <div><dt>Por</dt><dd>Camila (desde Telegram)</dd></div>
        <div><dt>Código</dt><dd>4xK9…q2Lm</dd></div>
      </dl>
      <div class="sello" aria-label="Sello: frenado">FRENADO<small>awanta · 27 nov</small></div>
      <div class="rec-dientes" aria-hidden="true"></div>
    </div>
    <button class="btn-prim">Compartir recibo</button>
    <a class="esp-link">Ver prueba pública</a>
  </div>
</figure>`;
}

function swatches(p) {
  return p.swatches.map(s => `
    <div class="sw"><div class="sw-c" style="background:${s.hex};color:${s.on}">${s.sample || 'Aa'}</div>
    <div class="sw-t"><b>${s.name}</b><code>${s.hex}</code><span>${s.use}</span></div></div>`).join('');
}

const BASE = fs.readFileSync(path.join(__dirname, 'base.css'), 'utf8');

for (const p of P) {
  const html = `<!doctype html>
<html lang="es-PE">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Awanta · Paleta ${p.letter} · ${p.name}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${FONTS}" rel="stylesheet">
<style>
:root{
${Object.entries(p.vars).map(([k, v]) => `  --${k}: ${v};`).join('\n')}
}
${BASE}
${p.css || ''}
</style>
</head>
<body class="dir-${p.letter.toLowerCase()}">
<div class="banda-prac">● Modo práctica · Hoy Awanta funciona solo con dinero de prueba. <u>Qué significa</u></div>
<section class="hero">
  ${p.heroDeco || ''}
  <header class="nav contenedor">
    <span class="logo">${icon.baul}<span>awanta</span></span>
    <nav><a>Cómo funciona</a><a>Qué NO hace</a><a>Preguntas</a></nav>
    <a class="btn-nav">Probar sin dinero</a>
  </header>
  <div class="contenedor">
    <h1 class="palabra"><span class="w">Awanta</span><span class="cola" aria-hidden="true">${aaa(26, p.aaaFrom, p.aaaTo)}</span><span class="punto" aria-hidden="true"></span></h1>
    <div class="hero-grid">
      <div class="copy">
        <p class="kicker">Tu baúl de dólares digitales ${wincha(10, 'mini')}</p>
        <h2 class="titular">Aguanta. <span class="t2">Espérate un</span> <span class="acento">toque.</span></h2>
        <p class="bajada">Lo grande espera. Si no fuiste tú, lo frenas.</p>
        <div class="ctas"><a class="btn-hero">Probar sin dinero</a><a class="link-hero">Crear mi baúl</a></div>
      </div>
      <div class="panel">
        <div class="panel-h"><b>Pruébalo: cada «a» es una hora</b><span class="pill-ej">● Ejemplo</span></div>
        <p class="panel-k">¿Cuánto sacas?</p>
        <div class="chips"><span class="chip">20 USDC</span><span class="chip">300 USDC</span><span class="chip on">1,500 USDC</span></div>
        <p class="panel-k">Tu baúl</p>
        <div class="chips"><span class="chip">Tranquilo</span><span class="chip on">Equilibrado</span><span class="chip">Estricto</span></div>
        <div class="resultado"><p class="res-t"><span class="res-ic">${icon.reloj}</span>1,500 USDC espera 24 h</p>${wincha(24)}<p class="res-s">Mientras espera, lo frenas. Sale el sábado a las 6:00 p. m.</p></div>
      </div>
    </div>
  </div>
</section>
<section class="app">
  <div class="contenedor">
    <p class="kicker k-app">La app en esta paleta</p>
    <div class="tels">${phoneHome(p)}${phoneEspera(p)}${phoneRecibo(p)}</div>
  </div>
</section>
<section class="paleta">
  <div class="contenedor">
    <p class="kicker">Paleta ${p.letter} · ${p.name}</p>
    <p class="concepto">${p.concept}</p>
    <div class="sws">${swatches(p)}</div>
  </div>
</section>
</body>
</html>`;
  fs.writeFileSync(path.join(OUT, `palette-${p.letter.toLowerCase()}.html`), html);
  console.log('wrote', p.letter);
}
