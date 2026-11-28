# 11 · La app (/app) con la identidad La Mano, PWA y devnet real

La app bajo `/app` se rehízo desde cero con La Mano y reemplaza por completo a «La Tapa» (tokens, componentes, íconos, logos, favicon, OG). La landing (`/`) no se rediseñó: solo comparte tokens (`src/styles/mano-tokens.css`) y reutiliza `Palm`, `Knob`, `Wordmark` y `useHold` (ahora con duración configurable).

Capturas: `app/docs-screenshots/app-mano-*.png` (390 px a 2x, 768 y 1440 de cada pantalla con el simulador; `app-mano-devnet-*` son del recorrido real en devnet; `app-mano-offline-390.png` es la página sin conexión del service worker).

## 1. Mapa de información

```
/                      Landing (sin cambios)
/app                   Entrada ─┬─ Probar sin plata real → billetera de práctica → /app/crear
                                └─ Conectar mi billetera (Wallet Standard / Abrir en Phantom en el celular)
/app/crear             Alta por pasos (6) ── éxito → /app/guardar
                                                                    ┌───────── Barra inferior (móvil) ─────────┐
/app/inicio      Baúl ───────────────┐                              │ Baúl · Movimientos · (Palma) · Reglas · Cuenta │
/app/movimientos Movimientos («Tu cuerda»)   destinos               └──────────────────────────────────────────┘
/app/reglas      Reglas (perilla, rescate, confianza, cambios esperando)
/app/cuenta      Cuenta (Modo práctica, fondos de prueba, avisos, instalar, ayuda, soles, salir)
            Palma central / acciones laterales:
/app/guardar     Guardar (desde mi billetera · recibir con QR)
/app/sacar       Sacar (monto → [destino si espera] → confirmar)
/app/salvar      Poner a salvo (mantener 3 s)
            Detalle y resultados:
/app/retiro?id=&vault=   Retiro esperando (cuenta regresiva, frenar, enviar). El bot sigue abriendo /app/retiro?vault=
/app/recibo/[id]         Recibo (id = firma de devnet)
/app/ayuda · /app/soles (vista previa) · /offline.html (service worker)
```

Rutas viejas redirigen: `/app/panel→inicio`, `/app/recibir→guardar`, `/app/seguridad` y `/app/mas/limites→reglas`, `/app/mas→cuenta`, `/app/mas/ayuda→ayuda`.

## 2. Flujos

```
Alta (una idea por paso, barra de progreso, el borrador se guarda en cada paso)
 [Entrar] → 1 Tu nombre → 2 Tus reglas (perilla + «Ojo») → 3 Cuenta de rescate (o «usar una de práctica»)
          → 4 Persona de confianza (sí / ahora no) → 5 Avisos → 6 Revisar (cada fila con «Cambiar»)
          → [¿falta SOL? pide SOL de prueba] → create_vault + crea la cuenta de USDC del rescate → Listo
 «X Guardar y seguir después»: guarda el borrador; al volver con la misma billetera sigue en el mismo paso.

Sacar
 Monto ─┬─ ≤ lo que sale al toque hoy → hoja «¿Sacas al toque?» → withdraw_small → Recibo
        └─ > límite (o «¿A otra cuenta? Eso espera») → Destino (tu billetera · rescate · otra con nombre)
           → hoja «¿Pides el retiro?» → request_withdrawal → Retiro (cuenta regresiva)

Retiro esperando
 Cuenta regresiva + cuerda ─┬─ Mantén la palma 1 s → cancel_withdrawal → Recibo «Retiro frenado»
                            ├─ «Fui yo, todo bien» → Baúl
                            └─ vence → «Enviar ahora» → execute_withdrawal → Recibo

Poner a salvo: (¿solo frenar un retiro? → Frenar) → destino fijo con fecha → Mantén 3 s → secure_all → Listo → Recibo
Reglas: perilla ─┬─ más estricto → hoja → tighten_config (al toque)
                 └─ más flojo   → hoja → request_config_change (espera) → «Aplicar» al vencer / «No fui yo, cancelar»
        Rescate / persona de confianza: cambiar, agregar o quitar → request_config_change (espera)
Práctica del freno (solo billetera de práctica): «Simular un retiro que no pediste» → aparece en tarjeta tinta → frenar
```

## 3. Design system (`src/styles/app.css`, prefijo `.ma-`)

- **Tokens** compartidos en `mano-tokens.css` (`.mano, .ma`): azul `#1E3CFF` dominante, nube `#F4F6FF`, tinta `#0A0E33`, lima `#D8FF3C` solo para lo activo (Modo práctica, freno, regla elegida, nudo frenado). Nuevos en la app: `--ma-ok #0F7A4A` (5.33:1 sobre blanco, confirmaciones), `--ma-err #B3261E` (solo errores de formulario, nunca para frenar), fondo de «Ojo» `#FFF6D6`.
- **Tipografía**: Bricolage Grotesque (títulos, montos, `opsz` 48–96) e Inter, cargadas en el layout raíz (ya no hay Atkinson/Fraunces).
- **Componentes** (`src/components/app/`): `Button` (primary · tinta · light · outline · ghost · on-azul, con estado de envío), `Money` (centavos suaves), `PracticePill`, `Avatar` (iniciales o palma), `Note`/`ErrorNote` (qué pasó + qué sigue + reintentar), `EmptyState` y `Success` (palma + check lima), `Skeleton`, `PalmLoader` (los dedos se doblan por turnos), `Steps` (barra de progreso), `HoldButton` (gesto firma, 1 s o 3 s, puntero y teclado, vibración, anuncios), `Cord` + `useCountdown` (nudo que avanza con la espera; lima al frenar), `WaitSummary`, `Sheet` (hoja inferior con manija arrastrable en móvil, diálogo desde 640 px; `<dialog>` nativo), `Toast` (con acción), `KnobRow` y `PresetDial` (perilla, radiogroup con flechas/Inicio/Fin), `MovementList` (cuerda con nudos por tipo), `Receipt` (ticket con corte), `AccountFields` (nombre obligatorio + dirección con «Pegar»), `ConnectOptions`, `Qr`, íconos propios (baúl, cuerda, perilla, palma).
- **Shell responsivo** (`shell.tsx`): `< 640` app nativa (barra superior compacta pegada, barra inferior con 4 destinos y la palma central que abre la hoja de acciones; las tareas ocultan la barra y muestran X/volver; safe-areas con `viewport-fit=cover`); `640–1023` riel lateral azul; `≥ 1024` navegación lateral completa con acciones, píldora de práctica y billetera, y paneles de dos columnas (inicio, reglas). Transición breve de entrada entre pantallas (`template.tsx`), desactivada con `prefers-reduced-motion`.

## 4. PWA

- `public/manifest.webmanifest`: `id /app`, `start_url /app?fuente=pwa`, `display standalone`, `theme/background #1E3CFF`, íconos 192/512 y maskable 512, atajos Guardar/Sacar/Poner a salvo. Splash de Android = fondo azul + ícono; iOS usa `apple-touch-icon` y `apple-mobile-web-app-*`.
- `public/sw.js`: precarga solo `offline.html` e íconos; navegación siempre red primero y, sin red, la página sin conexión con estilo; cachea solo `/_next/static` (inmutable). **No** toca `/api`, el RPC (otro origen) ni HTML con datos. `next.config.ts` sirve `sw.js` sin caché.
- Instalar: `beforeinstallprompt` se guarda y se ofrece en una tarjeta discreta del inicio (descartable) y en Cuenta; en iOS se muestra «Compartir → Agregar a inicio».
- Verificado con `scripts/pwa-check.cjs`: manifest correcto, SW activo (`/sw.js`), sin red la navegación muestra «Sin conexión · Awanta», y la caché no contiene `/api` ni páginas `/app` (25 archivos estáticos).

## 5. Conexión real a devnet

- `AnchorVaultClient` (`src/lib/anchor-client.ts`) implementa `VaultClient` contra `ARvxHjkkjL4SiAvxeFYMPJF28kUBNcD3ajABcXo8unb3` y el USDC de prueba `2ffGpAmp…2z6W`. Construye instrucciones con un codificador Borsh mínimo **guiado por el IDL** (`src/lib/solana/codec.ts`; discriminadores y tipos salen de `awanta-idl.json`, copia de `target/idl`), deriva PDAs (`vault`, `wd`, `cfg`), crea cuentas de USDC con `CreateIdempotent`, simula antes de pedir la firma y traduce errores del programa (6000+), de la billetera y del RPC a mensajes humanos. Lee el baúl, los últimos 20 retiros y 10 cambios por PDA (sin `getProgramAccounts`), ajusta la cuenta regresiva al reloj de la cadena y escucha cambios por websocket + sondeo cada 15 s. Movimientos y recibos salen de los **eventos** del programa en los logs (`getSignaturesForAddress` + `getTransaction`).
- **Solo devnet**: se rechaza cualquier URL con mainnet/testnet y se verifica el hash génesis de devnet antes de operar (cliente y ruta del grifo).
- **Billeteras**: billetera de práctica (llave temporal en `localStorage`, rotulada siempre como de prueba; se puede borrar desde Cuenta) y cualquier billetera Wallet Standard (Phantom, Solflare, Backpack…) vía `@wallet-standard/app`, firmando con `solana:signTransaction` en `solana:devnet` y enviando nosotros al RPC de devnet. En el celular sin extensión se ofrece «Abrir en Phantom/Solflare» (enlaces universales de navegador interno). Reconexión silenciosa de la última billetera.
- **Fondos de prueba**: el grifo público por RPC de devnet hoy responde `410 Gone: The RPC faucet is closed on this cluster` (probado el 28 nov). La app lo intenta y, si falla, usa `/api/faucet` (opcional, solo si existe `FAUCET_PRIVATE_KEY`: 0.05 SOL si la cuenta tiene menos de 0.02 y 100 USDC de prueba, 1 vez cada 10 min y 5 por día por IP y por cuenta). Sin esa variable la UI explica qué hacer (faucet.solana.com con la dirección, pedir USDC al equipo o enviarlo desde otra billetera de devnet).
- **Alertas**: si existe `NEXT_PUBLIC_BOT_USERNAME`, el alta y Cuenta ofrecen `t.me/<bot>?start=<dirección del baúl>`; si no, se dice que los avisos están en la app.
- **Simulador**: `NEXT_PUBLIC_VAULT_MODE=mock` usa `MockVaultClient` (mismas reglas, sin red). `?demo=1` carga un baúl de ejemplo para capturas deterministas. `NEXT_DIST_DIR` permite compilarlo aparte (`.next-mock`).
- **Dependencias nuevas** (app): `@solana/web3.js 1.98.4`, `@wallet-standard/app`, `@wallet-standard/base`, `@solana/wallet-standard-features`, `bs58`, `buffer`, `qrcode-generator`. Se probó `@coral-xyz/anchor` y se descartó: traía `toml` con 2 avisos *high* y peso extra en el navegador. `npm audit` final: **4 moderadas**, todas por `@solana/web3.js` 1.x → `jayson` → `uuid` (<11.1.1, solo con `buf` en v3/v5/v6, no usado) y `stream-json` (solo rutas de servidor de jayson). La «solución» de npm es saltar a otra versión mayor; se deja documentado.

## 6. Prueba de punta a punta en devnet (real)

`app/scripts/e2e-devnet.cjs` (Playwright, 390 px, billetera de práctica) levanta `next start` con `FAUCET_PRIVATE_KEY` tomada de `PRIVATE_KEY` solo en el entorno del proceso (nunca se imprime ni se escribe). Última corrida: 28 nov 2026, 17:51–17:53 UTC, **12/12 pasos OK, 0 errores de consola**. Una corrida anterior (15:50 UTC) también pasó 12/12.

| Paso | Instrucción | Firma (devnet) |
|---|---|---|
| Crear baúl + cuenta de USDC del rescate | `create_vault` | `52UbsF6D4UG7ojSdLstoKeCG7zimv72B1gkUKaU9XA5rNRghnXofqEbuTVpLteQ1eAZSXeL1ijf4f8JhpH9pZvvg` |
| Pedir USDC de prueba | `/api/faucet` (MintTo) | OK (SOL también vino del grifo propio: el airdrop público está cerrado) |
| Guardar $100 | `deposit` | `46UDohWA7khWksS8YjSdKjqWbikUH5Lqzyy9F4gGg2exFAbsGeLLVWfHQwiDEJFnhXs3yjvHxCLdxuAbwGm86TuX` |
| Sacar $20 al toque | `withdraw_small` | `5ddw6xGULS8bYCdZKFpYJn48NaD7coeLBDKntAyP8YFfRwBXPyvK7JiS4nfT8zdPGLKvEE9qU7HFr44t67yCBwvp` |
| Pedir retiro $50 | `request_withdrawal` | cuenta del pedido `3Zq294WeQBypsubcUdG17ZNEYHdqKzL3gQGKemrWLRzc` |
| Frenar manteniendo la palma 1.3 s | `cancel_withdrawal` | `3neBsK18oFBTAnkU8uhdpu7PM778tstFz9Q1p6JDhps5395yBPh5dS35YPtbG8PhhzFi9ARNnACDH5JfPzhxiaFR` |
| Pedir retiro $40, esperar 60 s y enviar | `execute_withdrawal` | `jBHesvo2B3uKso7x2spPhniqCYQmEVRYKjoef7syZ8xF8yjjoD7XXFYfABVhRg7LKvHThiHJF4GdFkCBQsg77ph` |
| Endurecer a Estricto | `tighten_config` | OK |
| Pedir aflojar a Equilibrado | `request_config_change` | OK (queda esperando) |
| Poner a salvo manteniendo 3.3 s | `secure_all` | `qoCdwb3cpuD9ECHgAG2nwXjruSQVWTmyPHqgXF7hAwesxNoMEBjcxq61JA7pAP84fGxrwSMcskHb6zYWBV4XavA` |
| Movimientos desde eventos | lectura | 10 movimientos |

Firmas de la corrida anterior, para cruzar: create `5XcKabnS…BukWvtDo`, deposit `46bhTQYc…3KNqyxT3`, withdraw_small `55PKv2ni…wKu17b2M`, cancel `5LDNr5Gd…jwnDhHBCXrLu`, execute `4nLeukDX…n6wWngWctt`, secure_all `4ZSosNVV…ZJ4V4ueaUyWH5` (verificada por RPC: `err: null`, log `Instruction: SecureAll`).

No probado de punta a punta: Phantom real (no hay extensión en el entorno; la integración Wallet Standard compila y se probó la detección vacía y el estado «Instalar Phantom»), `apply_config_change` y `cancel_config_change` desde la UI (código listo, el e2e deja el cambio esperando), persona de confianza frenando desde otra billetera, y el flujo sin `FAUCET_PRIVATE_KEY` contra la red (solo se verificó que la ruta responde 404 y la UI lo explica).

No se encontró ningún bug del programa.

## 7. Métricas reales

Lighthouse 12.8.2 (Chromium 1243 headless, `next start` local; el simulador en :3200 para pantallas con datos). Lighthouse 12 ya no tiene categoría PWA: la PWA se verificó con `scripts/pwa-check.cjs` (sección 4).

| Pantalla | Perf | A11y | Best Pr. | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| Entrada, móvil | 86 | 100 | 100 | 1.1 s | 3.7 s | 220 ms | 0 |
| Entrada (build devnet), móvil | 86 | 100 | 100 | 1.1 s | 3.7 s | 200 ms | 0 |
| Baúl (inicio), móvil | 89 | 100 | 100 | 1.1 s | 3.2 s | 240 ms | 0 |
| Baúl (inicio), escritorio | 100 | 100 | 100 | 0.3 s | 0.7 s | 0 ms | 0.005 |
| Crear, móvil | 84 | 100 | 100 | 1.5 s | 3.8 s | 230 ms | 0 |

Otras verificaciones: `npm run lint`, `npx tsc --noEmit` y `npm run build` en verde (también la compilación del simulador). Sin errores de consola y sin desborde horizontal en todas las capturas a 390, 768 y 1440.

## 8. Auditoría con las 10 heurísticas de Nielsen

| Heurística | Cómo la cumple | Riesgo |
|---|---|---|
| 1. Visibilidad del estado | Píldora lima «Modo práctica» en cada pantalla; cuenta regresiva real con cuerda; botones con «Confirmando en devnet…»; esqueletos (nunca «$0» mientras carga); barra de pasos; toasts; recibo inmediato | El RPC público puede tardar 5–15 s en confirmar: el estado de espera es largo |
| 2. Coincidencia con el mundo real | Baúl, espera de seguridad, cuenta de rescate, persona de confianza, Frenar, Poner a salvo; montos en $ y frases («Sale en 40 s»); la palma = «espérate» | «USDC de prueba» y «SOL de prueba» siguen siendo términos técnicos en Cuenta |
| 3. Control y libertad | Volver sin perder datos en el alta; «Guardar y seguir después»; X en cada tarea; frenar cualquier retiro; cancelar cambios de reglas; soltar antes del 1 s no hace nada. El «deshacer» de Awanta es el freno: todo retiro grande y todo cambio que afloja se puede frenar o cancelar mientras espera | Lo que sale al toque y poner a salvo no se deshacen (se dice antes) |
| 4. Consistencia y estándares | Mismo gesto (mantener la palma) para frenar y poner a salvo; mismas hojas de confirmación; misma tarjeta azul para toda espera; navegación igual en móvil (barra) y web (lateral) | Dos duraciones del gesto (1 s y 3 s) |
| 5. Prevención de errores | Validación de direcciones y nombre obligatorio; no permite rescate = tu billetera ni confianza = rescate; avisa «No te alcanza» antes de firmar; simula la transacción antes de abrir la billetera; mantener 3 s para lo irreversible | Una dirección válida pero equivocada no se puede detectar |
| 6. Reconocer antes que recordar | Cuentas con nombre y últimos 4; revisión final con «Cambiar» por fila; destino fijo con fecha de registro en Poner a salvo; perilla con las tres palabras siempre visibles | Los nombres viven solo en este navegador |
| 7. Flexibilidad y eficiencia | Montos rápidos («Todo»), atajos del manifest (Guardar/Sacar/A salvo), teclado completo (perilla con flechas, mantener con Espacio), panel de dos columnas en escritorio | No hay modo simple (Don Julio) todavía |
| 8. Estética y minimalismo | Una tarea por pantalla, densidad del slide 09; lima solo en lo activo; ayuda detrás de «¿Cómo funciona?» | Cuenta concentra varios temas |
| 9. Ayudar a reconocer y recuperarse de errores | Cada error dice qué pasó y qué sigue («Te falta SOL de prueba… pide en Cuenta»), con reintento y enlace a faucet; cancelar en la billetera = «No pasa nada» | Errores raros del RPC caen en «Algo no salió» |
| 10. Ayuda y documentación | Ayuda breve con 3 pasos y 7 preguntas; ayuda contextual en cada paso del alta; nota «Ojo» del riesgo al toque | No hay tour guiado |

## 9. Decisiones

1. **Sin Anchor en el navegador.** Codificador Borsh de ~200 líneas guiado por el IDL: menos peso y sin los avisos *high* de `toml`. Si el IDL cambia, basta copiarlo.
2. **Wallet Standard directo** en lugar de `@solana/wallet-adapter-react`: menos dependencias y Phantom/Solflare/Backpack se registran solos. Firmamos y enviamos nosotros a devnet.
3. **Billetera de práctica = «Probar sin plata real».** Se crea al entrar, se rotula siempre y se puede borrar. La cuenta de rescate «de práctica» se ofrece como atajo, con la advertencia de que con plata real debe estar en otro equipo.
4. **Palma central en la barra inferior** abre una hoja con Guardar · Sacar · Poner a salvo; en escritorio esas acciones viven en la navegación lateral.
5. **El nudo solo marca tiempo**: retiros y cambios esperando, y la lista de movimientos («Tu cuerda»).
6. **Retiro chico solo a tu billetera** (regla del programa): sacar a otra cuenta siempre espera, y la UI lo ofrece con «¿A otra cuenta? Eso espera».
7. **Poner a salvo con 3 s** (PRD P5) y frenar con 1 s (gesto firma).
8. **Nombres y perfil solo en el navegador** (no on-chain): nada personal sale del equipo.

## 10. Pendientes

- Probar con Phantom real (escritorio y navegador interno del celular) y con 3–5 personas el gesto y el alta.
- Guardiana: el enlace del bot permite frenar desde la billetera de la persona de confianza (`/app/retiro?vault=`), pero falta «Poner a salvo» para ella desde la UI y una vista de «baúles que cuido».
- En retiros grandes se muestra la cuenta de USDC de destino (ATA) en vez de la billetera; conviene mostrar la billetera.
- LCP móvil 3.2–3.8 s: la app se pinta en el cliente; se puede bajar con un esqueleto renderizado en el servidor y dividiendo `@solana/web3.js`.
- Definir el grifo en producción (`FAUCET_PRIVATE_KEY` en Dokploy) o dejar la guía manual; el airdrop por RPC de devnet está cerrado.
- `NEXT_PUBLIC_*` ahora se pasan como *build args* en `docker-compose.yml`; revisar en Dokploy.
- Modo simple (Don Julio), splash de iOS con imágenes por tamaño, avisos por Telegram reales.
- Las capturas antiguas `id-app-*` (La Tapa) siguen en `docs-screenshots/` como historial.
