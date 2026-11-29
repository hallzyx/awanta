# Awanta · web (landing + app)

Next.js 16 (App Router) + TypeScript + Tailwind 3. Solo modo claro.

**Diseño v2 «Awantaaa»** (`docs/design/redesign/01-recommendation.md`): el nombre es la interfaz. Cada «a» después de «Awanta» es una hora de espera (20 USDC → «Awanta.»; 1,500 USDC en Equilibrado → 24 «a»; Estricto → 72). La voz (C) grita en la bienvenida y susurra en la emergencia; la prueba es un **comprobante** (B) con sello FRENADO. Base de la v1 «Vecino sereno» en `docs/design/` (componentes, pantallas y copy).

| Pieza | Dónde |
|---|---|
| Tokens v2 (`--cielo`, `--papel`, `--tinta-900 #111413`, `--espera-a-ini/fin`, `--espera-txt`, `--recibo-*`, `--sello`, `--display-xxl/xl`, `--radius-pill`) | `src/styles/tokens.css`, `tailwind.config.ts` |
| Fuentes (`next/font`): Figtree (interfaz), Bricolage Grotesque opsz+wdth (titulares, wordmark, la palabra), IBM Plex Mono (solo recibos). Fraunces ya no se usa | `src/app/layout.tsx` |
| `<Estiron horas size="hero"\|"inline">`: la palabra estirada. Ajuste al ancho por CSS (`100cqw ÷ ancho natural`), estimación en el servidor y medida real cuando carga la fuente; nunca se parte ni desborda; `role="img"` + `aria-label` con el dato real; las «a» son `aria-hidden`; sin bucles; `prefers-reduced-motion` sin estirón ni transición | `src/components/estiron.tsx` |
| `<Recibo>`, `<ReciboFila>`, `<ReciboTotal>`, `<Sello>`: comprobante compartido por P6 y la landing | `src/components/recibo.tsx` |
| `<Mas resumen>`: divulgación progresiva con `<details>/<summary>` (teclado y lector de pantalla, resumen ≥ 44 px). Criterios y tabla antes/después en `docs/design/redesign/03-carga-cognitiva.md` | `src/components/mas.tsx` |
| Fondo «panza de burro» con grano | landing y P1 (`.bg-cielo-grano`, `html[data-cielo]`) |
| **v3 «La wincha de horas»** (`docs/design/redesign/04-visual-didactico.md`): la cola de «Awantaaa» como cinta métrica, cada marca = una hora. `<Wincha horas encendidas corte tic>`, `<Numero>`, `<Etiqueta>`, `<Acento>`, `useEnVista` | `src/components/wincha.tsx` |
| **v4 «App móvil»** (`docs/design/redesign/05-app-movil.md`): una tarea por pantalla. Shell con barra inferior fija (Inicio · Movimientos · Seguridad · Más, `aria-current`, badge ámbar de retiros en espera, zona segura), encabezado mínimo (título o volver + chip Modo práctica), transiciones de 160 ms y marco de teléfono de 430 px en escritorio | `src/components/app-shell.tsx`, `TopBar`/`Screen` en `src/components/ui.tsx`, `src/components/frenar.tsx`, sección «v4» de `src/app/globals.css` |
| Tokens v3: acentos con propósito, `--sec-y`, `--gap-*`, `--radius-card`, `--shadow-soft/lift`, movimiento `--mov-instante/calma/espera/sello/tic` + curvas. Un solo bucle ambiental (`tic`); `prefers-reduced-motion` deja todo en su estado final | `src/styles/tokens.css`, `src/app/globals.css` |

> **Modo práctica.** La app de hoy es una **simulación en el navegador**: no se conecta a Phantom ni a ninguna red, y no mueve dinero real. Todo se rotula así en la interfaz.

## Cómo correr

```bash
cd app
npm install
npm run dev          # http://localhost:3000
npm run lint         # ESLint (flat config, next/core-web-vitals + typescript)
npm run typecheck    # tsc --noEmit
npm run build && npm start
```

Variables opcionales (públicas, se incrustan al construir):

| Variable | Uso |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | URL canónica para metadatos, Open Graph, sitemap y robots |
| `NEXT_PUBLIC_BOT_USERNAME` | Si existe, el paso de alertas abre `t.me/<bot>`; si no, ofrece «Simular mensaje de prueba» |
| `NEXT_PUBLIC_SOLANA_CLUSTER`, `NEXT_PUBLIC_RPC_URL`, `NEXT_PUBLIC_PROGRAM_ID` | Reservadas para la implementación devnet de `lib/vault.ts` |

### Docker

`Dockerfile` multi-etapa (`deps` → `builder` → `runner`) con `output: "standalone"`, usuario no root (`nextjs`, uid 1001), `EXPOSE 3000` y sin publicar puertos (Dokploy/Traefik enruta por dominio, ver `docker-compose.yml` en la raíz).

```bash
docker build -t awanta-web --build-arg NEXT_PUBLIC_SITE_URL=https://tu-dominio ./app
```

### Capturas de revisión

```bash
npm run build && npx next start -p 3100 &
NODE_PATH=$(npm root -g) node scripts/screenshots.cjs http://localhost:3100   # requiere Playwright global
```

Se guardan en `docs-screenshots/` a 390 px (a 2x) y 1440 px (marco de teléfono).
- **Landing** (hace scroll por toda la página y fija el estado final de las entradas animadas): `landing` (completa), `landing-hero`, `landing-chico` («Awanta.»), `landing-estricto` (72 «a»), `landing-frenado` (diálogo + recibo con sello).
- **App móvil** (`m-`, recorre el flujo completo: Inicio → Sacar → retiro en espera → Frenar → recibo → Movimientos; Seguridad → Poner todo a salvo; Más → Llevar a soles): `m-bienvenida`, `m-inicio` (retiro en espera), `m-inicio-tranquilo`, `m-recibir`, `m-sacar`, `m-retiro`, `m-recibo`, `m-movimientos`, `m-seguridad`, `m-salvar`, `m-mas`, `m-soles`; y a 390 px `m-reglas` (onboarding).

## Rutas

| Ruta | Pantalla |
|---|---|
| `/` | Landing v3, secuencia didáctica unida por la wincha: hero (la palabra + «Pruébalo», cielo) → 01 Cómo funciona: 3 pasos ilustrados con conector animado (`#como`) → 02 Míralo en acción: chat de Telegram con «No fui yo, frenar» funcional, panel con la espera latiendo y recibo con sello (`#sabado`) → 03 «Lo peor tiene tope»: 30 USDC + barra → 04 Por qué confiar: 24 h · Nunca · Abierto → 05 bloque oscuro «Lo que no hace» (3 + 3 plegadas, `#que-no-hace`) → 06 5 preguntas plegables + «Ver 4 más» (`#preguntas`) → cierre «Awanta.» + Modo práctica (`#modo-practica`) |
| `/app` | P1 Bienvenida sobre cielo (sin barra): la palabra se estira una vez (24 «a», 1.2 s). `/app?probar=1` carga el baúl de ejemplo y entra a Inicio |
| `/app/create` | Onboarding O2–O8 (flujo lineal, sin barra): conectar (simulado) → reglas (cada preset con su línea de «a»: 12/24/72) → cuenta de rescate → persona de confianza → alertas → confirmar → listo → guardar |
| `/app/home` | **Pestaña Inicio** (antes P3 Panel): saldo, «PUEDES SACAR HOY» como línea de comprobante (es también lo peor que puede pasar hoy), UNA tarjeta de estado («Todo tranquilo» con «¿Algo huele mal? Poner todo a salvo», o el retiro en espera con «No fui yo, frenar») y Recibir / Sacar |
| `/app/activity` | **Pestaña Movimientos**: en espera (abre P4) y hechos (cada fila abre su recibo). Badge ámbar en la barra mientras algo espera |
| `/app/seguridad` | **Pestaña Seguridad**: «Poner todo a salvo» primero; cuenta de rescate, persona de confianza, alertas y reglas (con la wincha y la asimetría) |
| `/app/mas` | **Pestaña Más**: Llevar a soles (Vista previa), Preguntas (`/app/mas/ayuda`), Qué puede y qué NO puede hacer Awanta (`/app/mas/limites`), Modo práctica explicado con sus herramientas (simular un retiro que no hiciste, que te lleva a Inicio, y Reiniciar) |
| `/app/recibir` | Recibir (pantalla completa, sin barra): monto + «Guardar en mi baúl»; la dirección del baúl va plegada |
| `/app/withdraw` | Sacar (sin barra): instantáneo dentro del límite o retiro con espera anunciado antes de confirmar |
| `/app/withdrawal?id=…` | P4 Retiro en espera (foco, sin barra): monto y destino primero, cuenta regresiva real con las «a» que quedan, «No fui yo, frenar» con confirmación ligera, «Fui yo», «Ya puede salir / Enviar ahora». El bot abre `/app/withdrawal?vault=…` (sin `id`: muestra el que sale primero) |
| `/app/safety` | P5 Poner todo a salvo (foco, sin barra): «Respira», frenar primero, destino fijo, mantener presionado 3 s (teclado y alternativa en dos pasos) |
| `/app/receipt/[id]` | P6 Recibo como comprobante (con la barra, Movimientos activa): Plex Mono, reglas discontinuas, borde dentado, sello «FRENADO · hora · POR quién» que cae una vez, Modo práctica impreso; `?ver=publico` sin acciones ni barra |
| `/app/cash-out` | P7 Llevar a soles (sin barra): banda fija «VISTA PREVIA · No conectado a ningún exchange» arriba y abajo, tipo de cambio «(ejemplo)» |
| `/app/panel` | Redirige (307) a `/app/home` (`next.config.ts`), para no romper enlaces viejos |

## Estructura

```
src/
  app/            rutas (landing en page.tsx, app en app/…), layout, OG image, robots, sitemap
  components/     app-shell (barra inferior, marco, transiciones), ui (TopBar, Screen, PracticeChip, Sheet…), frenar, estiron, wincha, recibo, countdown, hold-button, presets, account-field, brand, landing-hero, landing-como, landing-sabado
  copy/           es-PE.ts (app) y landing.ts: todo el texto de UI, para revisar vocabulario en un solo lugar
  lib/
    types.ts      tipos de dominio (baúl, retiro en espera, recibo…)
    mock.ts       datos de ejemplo (Camila, Mi Binance …7Kq2, Rosa …9Lm1) y presets
    vault.ts      interfaz VaultClient + implementación simulada (localStorage)
    store.tsx     VaultProvider / useVault / useNow
    format.ts     formatUSDC, ult4, formatHoraSalida, formatRemaining…
  styles/tokens.css  tokens v1 (docs/design/tokens.css) + v2 del rediseño (fuente de verdad)
```

## Conectar el programa (siguiente paso)

`src/lib/vault.ts` define `VaultClient` (async, tipado) con una función por instrucción del programa (`createVault`, `deposit`, `withdrawSmall`, `requestWithdrawal`, `executeWithdrawal`, `cancelWithdrawal`, `secureAll`, `getReceipt`, `subscribe`). Para devnet:

1. Instalar `@solana/web3.js`, `@coral-xyz/anchor` y `@solana/wallet-adapter-react` (+ `-base`; Phantom ya entra por Wallet Standard).
2. Crear `AnchorVaultClient implements VaultClient` usando el IDL; la cuenta regresiva debe leer `executable_at` de `PendingWithdrawal`.
3. Devolverlo en `getVaultClient()` y envolver `VaultProvider` con el `WalletProvider`.
4. Rellenar `Receipt.firma` con la firma del movimiento: el recibo muestra automáticamente «Ver prueba pública» (explorer en devnet).
5. Tratar el rechazo de Phantom (4001) como `VaultError("rejected")` → «No pasa nada…», nunca como error.

`loadDemo`, `simulateIntruder` y `reset` son solo para el Modo práctica simulado.
