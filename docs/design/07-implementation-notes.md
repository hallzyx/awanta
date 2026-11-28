# 07 · Notas de implementación (Next.js + TypeScript + Tailwind)

> Calendario del PRD (hora Lima, sáb 28 nov): **H3** 11:00–16:00 · **H4** 16:00–19:00 · **H5** 19:00–21:30 · congelar a las 21:30. Las estimaciones de esta guía son de planificación, no mediciones.

## 0. Setup de diseño (20 min, al inicio de H3)
1. Copiar `docs/design/tokens.css` a `app/src/styles/tokens.css` e importarlo en `globals.css` **antes** de `@tailwind base`.
2. Pegar el bloque `theme.extend` de `02-tokens.md` en `tailwind.config.ts`.
3. Fuentes con `next/font/google`:
   ```ts
   import { Figtree, Fraunces } from "next/font/google";
   export const ui = Figtree({ subsets: ["latin"], weight: ["400","500","600","700"], variable: "--font-figtree" });
   export const display = Fraunces({ subsets: ["latin"], weight: ["500","600"], variable: "--font-fraunces" });
   // <html lang="es-PE" className={`${ui.variable} ${display.variable}`}>
   ```
   > `tokens.css` ya lee esas variables: `--font-ui: var(--font-figtree, "Figtree"), system-ui…`. Con `next/font` se usa la fuente optimizada; con el `<link>` de Google Fonts funciona igual gracias al respaldo «Figtree».
4. Copiar `logo/*.svg` a `app/public/` (y `favicon.svg` como `app/icon.svg`).
5. Crear `app/src/copy/es-PE.ts` con las claves de `06-copy-deck.md`. **Ningún texto de UI va escrito directo en los componentes**, porque eso facilita la revisión de vocabulario de H5.
6. Helpers: `formatUSDC(n)` (`Intl.NumberFormat('en-US')` para respetar «2,480.00» como en el PRD **[Requiere confirmación:** ¿coma de miles o punto, estilo es-PE?**]**), `formatSaleEn(sec)`, `formatHoraSalida(date)` (`Intl.DateTimeFormat('es-PE', {weekday:'long', day:'numeric', month:'short', hour:'numeric', minute:'2-digit'})`), `ult4(address)`.

## 1. Orden recomendado

### H3 · MVP visible (5 h): solo lo que hace funcionar el demo «ladrón → frenar»
| # | Qué | Componentes | Tiempo aprox. |
|---|---|---|---|
| 1 | Layout base: columna de 480 px, barra superior con **chip Modo práctica** | TopBar, Chip | 20 min |
| 2 | Botones (primario, frenar sólido/suave, secundario) | Button | 20 min |
| 3 | Conectar Phantom (wallet adapter, solo Phantom) + estados de error | ConnectStep | 30 min |
| 4 | Crear baúl en **una sola pantalla** (P2 compacta): presets + cuenta de rescate con nombre | PresetCard, RescueField | 60 min |
| 5 | Panel P3: saldo, «puedes sacar hoy», **peor caso**, retiros en espera | Balance, RiskCard, PendingCard | 45 min |
| 6 | Sacar (chico inmediato / grande con espera anunciada) | WithdrawForm | 40 min |
| 7 | **P4** retiro en espera con cuenta regresiva + «No fui yo, frenar» | Countdown, StopButton | 45 min |
| 8 | **P5** poner todo a salvo con hold de 3 s | HoldButton | 40 min |
| — | Grabar video de respaldo y hacer el envío preliminar | | |

### H4 · Alertas y recibo (3 h)
1. **P6 Recibo** (pantalla y ruta pública `/recibo/[codigo]`) + «Ver prueba pública» (enlace al verificador público) + «Compartir» (`navigator.share`).
2. Paso de alertas en el onboarding (O6) con mensaje de prueba y estados de espera/error.
3. Componente Alert (variantes espera/calma/info) + plan B de **aviso en pantalla** (polling del estado del baúl cada 5 s).
4. Si queda tiempo: animación `pop` del check.

### H5 · Confianza y narrativa (2.5 h)
1. **P1 Bienvenida** con los 3 pasos (estáticos primero).
2. «Qué puede y qué NO puede hacer Awanta» (hoja o página).
3. **P7 Llevar a soles** con banda VISTA PREVIA (es estática y sale rápido).
4. Revisión de vocabulario: `grep -riE "wallet|vault|timelock|gas|fee|seed|firmar|cancel|pánico|seguro|garantiz" app/src` (solo debe aparecer en código, no en `copy/`).
5. Pulido: animaciones `rise` de los pasos de P1, respiración de P5, barra de P4.

### H6 (si hay holgura) · Modo simple
Clase `modo-simple` en `<html>` + un toggle en el menú. Gracias a las variables CSS, los tamaños crecen solos. Solo hay que **ocultar** «Llevar a soles» y la configuración, y agregar `montoEnLetras()`.

## 2. Qué recortar primero (en este orden)
1. Animaciones de «Cómo funciona» (P1) → pasos estáticos.
2. P2 escritorio de una sola página → se queda la versión compacta.
3. Onboarding paso a paso (O2–O8) → **P2 compacta** de una pantalla (ya planeada en H3).
4. Persona de confianza en la UI → fila «Próximamente» en P3 (si H2 la recortó).
5. Ayuda «¿Dónde encuentro la dirección…?» → enlace a un texto estático.
6. Escaneo QR en la cuenta de rescate → solo «Pegar».
7. Animación del saldo y del reloj de arena.
8. Esqueletos de carga → texto «Cargando…» con `aria-busy`.

**No se recorta nunca:** chip Modo práctica, banda VISTA PREVIA, peor caso visible, nombre obligatorio de la cuenta de rescate, hora exacta de salida, hold de 3 s, «Frenar» como acción principal en P4, recibo tras frenar.

## 3. Detalles de implementación delicados
- **Cuenta regresiva:** calcular con `executable_at` de la cadena, no con el reloj del navegador como fuente de verdad. `setInterval` de 1 s. Si queda más de 1 h, re-renderizar solo cuando cambie el minuto. Al llegar a 0, **refrescar el estado desde la cadena** antes de mostrar «Ya puede salir».
- **HoldButton:** `pointerdown` → `setTimeout(3000)` + clase CSS con `transition: transform 3s linear`. Cancelar en `pointerup/leave/cancel`. Teclado: `keydown` Space/Enter sin `e.repeat` → iniciar; `keyup` → cancelar. Usar `touch-action: none` y `user-select: none`. Ver la implementación en `preview.html` (≈20 líneas de JS).
- **Frenar desde la alerta:** el enlace de Telegram abre `/retiro/[id]` con el botón Frenar arriba. Si el retiro ya no está en espera, mostrar su estado final (frenado/enviado), nunca un error.
- **Errores de Phantom** (rechazo del usuario, código 4001): tratarlos como «No pasa nada…», **no** como error.
- **Montos:** USDC con 6 decimales on-chain. En la UI se muestran 2 decimales en el saldo y enteros en los límites.
- **Direcciones:** nunca renderizar la dirección completa en primer nivel. Mostrar `…{ult4}` y la completa solo en «Detalle» con botón Copiar.

## 4. Checklist de accesibilidad (WCAG 2.1 AA)

**Percepción**
- [ ] Contraste de texto ≥ 4.5:1 (tabla en `02-tokens.md`). `espera-400` **nunca** como color de texto.
- [ ] Ningún estado se comunica solo con color (chips con texto, íconos con label).
- [ ] Texto ≥ 16 px (≥ 20 px en Modo simple). Zoom al 200 % sin scroll horizontal (columna fluida, sin anchos fijos en px para el texto).
- [ ] `lang="es-PE"` en `<html>`.
- [ ] Íconos decorativos con `aria-hidden="true"`; los que son botón llevan `aria-label` («Escanear código QR»).
- [ ] Cifras con `tabular-nums` (cuenta regresiva estable).

**Operación**
- [ ] Objetivos táctiles ≥ 44 × 44 px (≥ 56 px en Modo simple); ≥ 12 px entre «Frenar» y «Fui yo».
- [ ] Todo se puede usar con teclado; orden de foco = orden visual; foco visible (`shadow-focus`).
- [ ] HoldButton operable con teclado (mantener Espacio/Enter) y con alternativa de 2 pasos para dificultades motoras.
- [ ] La cuenta regresiva **no** pone límite a la acción de la persona (frenar siempre está disponible mientras dure la espera).
- [ ] `prefers-reduced-motion`: sin animaciones salvo la duración del hold (que pasa a mostrar números 3-2-1).
- [ ] Nada parpadea más de 3 veces por segundo.

**Comprensión**
- [ ] Los errores dicen qué pasó, el estado de la plata y qué hacer, y están asociados al campo con `aria-describedby` + `aria-invalid`.
- [ ] Etiquetas visibles en todos los campos (no solo placeholder).
- [ ] Confirmaciones con frase humana antes de cualquier dato técnico.
- [ ] Vocabulario revisado contra la lista de `06-copy-deck.md §11`.

**Robustez y lectores de pantalla**
- [ ] Presets como `radiogroup` (flechas para moverse).
- [ ] Cuenta regresiva: `aria-label` completo + `aria-live="polite"` que anuncia cada 15 min (cada 10 s en Modo práctica).
- [ ] Alerta de retiro pedido: `role="alert"`; el resto, `role="status"`.
- [ ] Hojas/modales con `role="dialog"`, `aria-modal`, foco atrapado y devuelto al cerrar; `Esc` cierra (excepto durante «Poniendo todo a salvo…»).
- [ ] Botones en loading con `aria-busy="true"` y el texto del gerundio («Frenando…»).
- [ ] Probar una vez con VoiceOver (iOS) o TalkBack el flujo P4 → Frenar → P6 **[si hay tiempo]**.

## 5. Verificación rápida antes de congelar (21:30)
- [ ] El chip «Modo práctica» se ve en todas las pantallas.
- [ ] P7 tiene la banda arriba y abajo, y el tipo de cambio dice «ejemplo».
- [ ] No aparece «seguro», «garantizado» ni «100 %» en ningún texto de UI (incluido el `<title>` y los metadatos OG).
- [ ] P4 → Frenar → recibo funciona 3 veces seguidas en el ensayo.
- [ ] Capturas a 390 px sin scroll horizontal.
