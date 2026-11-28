# 10 · Landing con la identidad La Mano

La landing (`/`) se rehízo desde cero con la identidad aprobada **La Mano** (`09-mano-final`): palma blanca protagonista, azul eléctrico dominante, lima solo para lo activo, Bricolage Grotesque + Inter, el gesto firma de mantener la palma 1 s para frenar, la cuerda del quipu como guiño en la espera y la perilla de reglas. La app móvil (`/app`) sigue con «La Tapa» y no se tocó: los tokens de La Mano viven aislados bajo `.mano`.

Capturas: `app/docs-screenshots/mano-landing-*.png` (390 px a 2x, 768 y 1440; página completa, primer pantallazo y la demo llenándose y frenada).

## Estructura

Cada sección tiene una idea, un titular corto, hasta dos líneas de apoyo y una ilustración o mini-pantalla.

| # | Sección | Idea | Medio |
|---|---|---|---|
| — | Banda Modo práctica | «Es un prototipo en devnet: todo es plata de prueba» | Luz lima (el único bucle ambiental, muy discreto) y enlace al aviso del pie |
| — | Nav fija | Marca, 5 anclas, CTA | Wordmark en trazos, fondo azul con desenfoque |
| 1 | Hero | **Tu plata sabe decir «espérate».** | Palma blanca grande y móvil con saldo, perilla, 3 acciones y retiro esperando con cuerda y «Mantén la palma» (el relleno entra una vez) |
| 2 | Cómo funciona `#como` | Guardas · Lo grande espera · Si no fuiste tú, mantienes la palma | 3 tarjetas con mini-pantallas |
| 3 | Pruébalo `#prueba` | Mantén la palma. Frena. | **Demo interactiva real** |
| 4 | Tus reglas `#reglas` | Una perilla, tres palabras | **Perilla interactiva** con montos de ejemplo, nota «Ojo» visible y la regla de que aflojar también espera |
| 5 | Confianza `#confianza` | Confía en las reglas, no en nosotros | Tarjetas «Nunca / Sí / Aún no» y recibo de ejemplo con el nudo cerrado |
| 6 | Quipu | El primer ledger fue peruano: el quipu | Una frase sobre una cuerda con nudos |
| 7 | Preguntas `#preguntas` | 5 preguntas esenciales | Acordeón nativo `<details>` |
| 8 | CTA final | Pruébalo sin plata real | Palma lima en el anillo del gesto |
| — | Footer | Enlaces, código abierto, aviso honesto de prototipo (`#modo-practica`), MIT | — |

Lo que sale al toque se pierde si roban la cuenta: se dice en la nota «Ojo» de *Tus reglas* (junto al tope) y en la FAQ «¿Qué pasa si me roban el celular?». Ningún texto dice «seguro», «garantizado» ni «100 %». Los presets usan los valores reales de la app (`src/lib/mock.ts`, PRD §8.2): Tranquilo $100/12 h, Equilibrado $30/24 h, Estricto $10/72 h. Por eso el móvil dice «$30 al toque hoy» y no los $200 del slide.

## Tokens (`app/src/styles/mano.css`, scope `.mano`)

| Token | Valor | Uso · contraste WCAG calculado |
|---|---|---|
| `--m-azul` | `#1E3CFF` | Dominante. Nube encima 6.19:1, blanco 6.68:1 |
| `--m-azul-hondo` | `#1730E0` | Franja del quipu |
| `--m-nube` | `#F4F6FF` | Fondo claro. Azul encima 6.19:1 |
| `--m-tinta` | `#0A0E33` | Texto, banda, confianza, pie. Sobre nube 17.33:1 |
| `--m-lima` | `#D8FF3C` | Solo lo activo: Modo práctica, frenar, regla elegida y «espérate» en el titular. Tinta encima 16.28:1; lima sobre azul 5.81:1 |
| `--m-txt-2` | `#3A4070` | Texto secundario sobre nube, 9.07:1 |
| `--m-txt-3` | `#5A6090` | Texto terciario, 5.55:1 sobre nube y 5.98:1 sobre blanco |
| `--m-txt-on-azul` | `#DDE2FF` | Texto de apoyo sobre azul, 5.21:1 (el `#C9D0FF` del slide da 4.43 y no pasa AA) |
| `--m-txt-on-tinta` | `#A9B1E8` | Texto de apoyo sobre tinta, 9.03:1 |
| `--m-velo` / `--m-velo-2` | `#E9ECFF` / `#E3E7FF` | Fondos de ilustración; azul encima 5.69 y 5.45 |
| `--m-cuerda` | `#6E84FF` | Solo decorativo (cuerda) |
| Centavos del saldo | `#7A80B0` | 3.51:1, texto grande (62 px, 800) |

Tipografía con `next/font/google`, cargada solo en la landing (`components/landing/fonts.ts`): Bricolage Grotesque variable con eje `opsz` (titulares a `opsz 96`) e Inter variable, subset latin, `display: swap` y fallback ajustado (CLS 0). Foco: doble anillo blanco + tinta (tinta + lima sobre fondos oscuros), visible en los tres fondos. Botones y controles de 44 px o más; el botón de la demo mide 72 px.

## Componentes (`app/src/components/landing/`)

Server Components por defecto; `'use client'` solo en `use-hold.ts`, `hold-demo.tsx`, `presets-dial.tsx` y `reveal-observer.tsx`.

- `palm.tsx`: `Palm`, `AppIcon`, `Knob` (perilla con giro −60/0/60°) y `Cord` (cuerda HTML con nudo abierto o cerrado, que no se deforma al estirarse).
- `wordmark.tsx`: wordmark en trazos con `currentColor`.
- `practice-band`, `site-nav`, `hero`, `phone-mock`, `how-it-works`, `demo-section`, `hold-demo`, `use-hold`, `rules-section`, `presets-dial`, `trust-section`, `quipu-strip`, `faq`, `final-cta`, `site-footer`, `section-head`, `reveal-observer`, `fonts`.
- Copy centralizado en `app/src/copy/landing-mano.ts`. `src/copy/landing.ts` se mantiene solo porque `/app/mas/*` todavía lo importa.
- Página en `app/src/app/(inicio)/page.tsx`. El route group permite que la landing tenga su propio favicon (`icon.svg`), `apple-icon.png`, `opengraph-image.tsx` y `twitter-image.tsx` sin cambiar los de `/app`.

### La interacción: mantener la palma (`use-hold.ts`)

- Puntero (dedo o mouse, con `setPointerCapture`) y teclado: Espacio o Enter mantenidos, ignorando la autorrepetición.
- Se llena en 1 s. El avance se escribe como `--p` en cada frame, sin re-render, y el relleno lima se pinta solo con `transform`.
- Vibra suave (`navigator.vibrate`) al empezar y en cada cuarto, y fuerte (`[40,50,90]`) al frenar, si el dispositivo lo permite.
- Si sueltas antes, se cancela: el relleno vuelve con una transición y aparece «Soltaste antes: no pasó nada». Si la pestaña pierde el foco a mitad del gesto, también se cancela.
- Estados `idle`, `holding`, `cancelled` y `done` en `data-phase`. Al frenar, la cuerda se cierra en un nudo lima, el rótulo cambia a «Frenado» y el foco pasa a «Volver a probar»; al reiniciar, vuelve a la palma.
- Accesibilidad: `aria-describedby` con las instrucciones, región `role="status"` con anuncios (manteniendo, cancelado, frenado) y menú contextual bloqueado en pulsación larga.
- Probado con Playwright a 390, 768 y 1440: soltar a los 0.45 s da `cancelled`, mantener 1.25 s da `done` y Espacio mantenido 1.2 s da `done`, con anuncio.

La perilla es un `radiogroup` con índice móvil (flechas, Inicio y Fin). Gira la perilla y recalcula en vivo cuánto sale al toque, cuánto espera y qué pasa con un menú de $12, la luz de $45 y una laptop de $900.

## SEO y PWA

`title`, `description`, `canonical`, Open Graph y Twitter con imagen generada en el build (palma, titular y píldora de Modo práctica; fuentes OFL locales en `(inicio)/_fonts`). JSON-LD con `WebSite`, `SoftwareApplication` (FinanceApplication, MIT, repositorio) y `FAQPage`. `robots.txt` y `sitemap.xml` ya existían. Favicon SVG y `apple-icon` con el ícono de La Mano. `public/manifest.webmanifest` con `theme_color #1E3CFF` e íconos de 192 y 512 (y una versión maskable de 512), enlazado solo desde la landing. `NEXT_PUBLIC_SITE_URL` define el canonical en producción.

## Resultados medidos (reales)

Lighthouse 12 CLI con el Chromium de `/opt/pw-browsers/chromium-1243` (`--headless=new --no-sandbox`), contra `next start` local después de `npm run build`.

| Corrida | Performance | Accessibility | Best Practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| Móvil 1 | 94 | 100 | 100 | 100 | 1.1 s | 3.0 s | 60 ms | 0 |
| Móvil 2 | 97 | 100 | 100 | 100 | 1.1 s | 2.6 s | 80 ms | 0 |
| Móvil 3 | 96 | 100 | 100 | 100 | 1.1 s | 2.6 s | 100 ms | 0 |
| Escritorio | 100 | 100 | 100 | 100 | 0.3 s | 0.7 s | 0 ms | 0 |

La primera medición dio 86 en Performance móvil. Subió con dos cambios:

- Los `Link` a `/app` usan `prefetch={false}`, para no descargar la app durante la carga. TBT bajó de 280 a cerca de 100 ms.
- Las fuentes de «La Tapa» del layout raíz ya no se precargan en todas las rutas (`preload: false`). Eran unos 130 KB extra en la landing. Ver *Decisiones*.

Otras verificaciones: `npm run lint`, `npx tsc --noEmit` y `npm run build` sin errores. Sin errores de consola a 390, 768 y 1440. Sin desborde horizontal ni cajas fuera del ancho en 360, 375, 390, 414, 600, 768, 900, 1024, 1280, 1440 y 1920 px. Con `prefers-reduced-motion: reduce` no hay animaciones ni entradas: todo se ve en su estado final. Orden de tabulación: saltar al contenido, Qué significa, marca, anclas, CTA. El LCP es el H1 y nunca se anima.

Script reproducible: `app/scripts/landing-mano-screenshots.cjs` (capturas y prueba de la demo).

## Decisiones

1. **Presets reales, no los del slide.** El slide decía «$200 al toque»; la app y el PRD dicen $30 en Equilibrado. La landing usa lo verdadero.
2. **Lima en «espérate».** Es la palabra del gesto, lo activo. Sigue al slide 09, que resalta «espérate un toque» en lima. Fuera de eso, la lima solo aparece en Modo práctica, el freno y la regla elegida.
3. **Mock del hero estático y demo aparte.** El móvil del hero es una imagen (`role="img"` con resumen) para que el primer pantallazo no compita con la demo. La interacción real vive en `#prueba`, con espacio para explicar el gesto.
4. **Un solo bucle ambiental:** la luz de Modo práctica respira con opacidad y escala. Todo lo demás entra una vez (transform y opacity) y respeta el movimiento reducido.
5. **`preload: false` en las fuentes de La Tapa** (`src/app/layout.tsx`). Es el único archivo compartido que se tocó. `/app` las sigue cargando desde su CSS con el mismo `swap` (verificado con `document.fonts` en `/app` e `/app/inicio`). El único efecto posible es que la fuente llegue un instante más tarde la primera vez. Cuando `/app` pase a La Mano, se quita.
6. **Acordeón nativo** (`<details name="faq">`): accesible sin JS y exclusivo en navegadores modernos.
7. **Se borró la landing anterior** (`landing-hero`, `landing-como`, `landing-sabado`, `reveal`), que solo usaba `/`. Los estilos de La Tapa en `globals.css` quedan para `/app`.

## Pendientes

- Definir `NEXT_PUBLIC_SITE_URL` en el despliegue: el canonical, el OG y el sitemap dependen de esa variable.
- Validar con 3 a 5 personas que «Mantén la palma para frenar» se entienda a la primera y que la palma no se lea como «prohibido» (pendiente heredado).
- Probar la vibración en Android de gama baja. iOS Safari no expone `navigator.vibrate`, así que ahí el gesto funciona sin vibración.
- La imagen OG usa Bricolage estática (opsz 14) porque Satori no lee el eje `opsz`. Si se quiere el corte display, hay que exportar una instancia estática con opsz 96.
- Re-estilar `/app` con La Mano. Entonces conviene mover los tokens de `.mano` a un archivo común y quitar `preload: false`.
- Cuando exista auditoría o rampas reales, actualizar la tarjeta «Aún no», la FAQ «¿Es plata real?» y el aviso del pie.
