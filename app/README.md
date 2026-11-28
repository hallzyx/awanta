# Awanta · web (landing + app)

Next.js 16 (App Router) + TypeScript + Tailwind 3. Diseño «Vecino sereno» según `docs/design/` (tokens, componentes, pantallas y copy). Solo modo claro.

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

Se guardan en `docs-screenshots/` (390 px y 1440 px: landing, P3, P4, P5 y extras).

## Rutas

| Ruta | Pantalla |
|---|---|
| `/` | Landing: hero, cómo funciona en 30 s (con demo interactiva de «Frenar»), historia de Camila, presets, qué puede y qué NO puede, confianza, preguntas, aviso de Modo práctica, CTA |
| `/app` | P1 Bienvenida. `/app?probar=1` carga el baúl de ejemplo y entra al panel |
| `/app/crear` | Onboarding O2–O8: conectar (simulado) → reglas → cuenta de rescate → persona de confianza → alertas → confirmar → listo → guardar |
| `/app/panel` | P3 Panel: saldo, «puedes sacar hoy», peor caso, retiros en espera, estado, Recibir/Sacar/Llevar a soles, Poner todo a salvo, simulador de «retiro que no hiciste» |
| `/app/sacar` | Flujo Sacar: instantáneo dentro del límite o retiro con espera anunciado antes de confirmar |
| `/app/retiro?id=…` | P4 Retiro en espera: cuenta regresiva real, «No fui yo, frenar» con confirmación ligera, «Fui yo», «Ya puede salir / Enviar ahora» |
| `/app/salvar` | P5 Poner todo a salvo: «Respira», frenar primero, destino fijo, mantener presionado 3 s (teclado y alternativa en dos pasos) |
| `/app/recibo/[id]` | P6 Recibo; `?ver=publico` muestra la versión sin acciones |
| `/app/soles` | P7 Llevar a soles: banda fija «VISTA PREVIA · No conectado a ningún exchange» arriba y abajo, tipo de cambio «(ejemplo)» |

## Estructura

```
src/
  app/            rutas (landing en page.tsx, app en app/…), layout, OG image, robots, sitemap
  components/     ui (TopBar, PracticeChip, Sheet…), countdown, hold-button, presets, account-field, brand, landing-demo
  copy/           es-PE.ts (app) y landing.ts: todo el texto de UI, para revisar vocabulario en un solo lugar
  lib/
    types.ts      tipos de dominio (baúl, retiro en espera, recibo…)
    mock.ts       datos de ejemplo (Camila, Mi Binance …7Kq2, Rosa …9Lm1) y presets
    vault.ts      interfaz VaultClient + implementación simulada (localStorage)
    store.tsx     VaultProvider / useVault / useNow
    format.ts     formatUSDC, ult4, formatHoraSalida, formatRemaining…
  styles/tokens.css  copia de docs/design/tokens.css
```

## Conectar el programa (siguiente paso)

`src/lib/vault.ts` define `VaultClient` (async, tipado) con una función por instrucción del programa (`createVault`, `deposit`, `withdrawSmall`, `requestWithdrawal`, `executeWithdrawal`, `cancelWithdrawal`, `secureAll`, `getReceipt`, `subscribe`). Para devnet:

1. Instalar `@solana/web3.js`, `@coral-xyz/anchor` y `@solana/wallet-adapter-react` (+ `-base`; Phantom ya entra por Wallet Standard).
2. Crear `AnchorVaultClient implements VaultClient` usando el IDL; la cuenta regresiva debe leer `executable_at` de `PendingWithdrawal`.
3. Devolverlo en `getVaultClient()` y envolver `VaultProvider` con el `WalletProvider`.
4. Rellenar `Receipt.firma` con la firma del movimiento: el recibo muestra automáticamente «Ver prueba pública» (explorer en devnet).
5. Tratar el rechazo de Phantom (4001) como `VaultError("rejected")` → «No pasa nada…», nunca como error.

`loadDemo`, `simulateIntruder` y `reset` son solo para el Modo práctica simulado.
