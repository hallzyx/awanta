# 04 · Visual didáctico: «La wincha de horas»

> Feedback del equipo: «todavía hay mucho texto y no un diseño; falta un diseño y espaciado amigable entre los elementos; hacerlo más didáctico (véase tezeo.arroz.dev)», con baja carga cognitiva. Ajuste posterior: no copiar nada de la referencia; analizar su dinamismo e identidad y crear el equivalente propio de Awanta.
> Lo que no cambia: «Awantaaa» que se estira, «Aguanta. Espérate un toque.», el recibo con sello FRENADO, el ladrillo solo para frenar, el ámbar de la espera, el baúl con reloj de arena, la voz peruana, el vocabulario del PRD, los rótulos Modo práctica y Vista previa, «lo peor que puede pasar hoy» siempre visible, AA, ≥ 44 px y solo modo claro.

## 1. Diagnóstico de la referencia (método, no marca)
Revisé `ref-desktop*.png`, `ref-c1/c2.png`, `ref-mobile*.png` y la captura de movimiento (`motion/`, 55 elementos animados).

| Por qué se siente amigable | Lo confirmo | Equivalente en Awanta |
|---|---|---|
| Cada idea **se ve antes de leerse**: número, título corto, 2 líneas y una mini-pantalla | Sí. El texto de cada paso cabe en 2–4 líneas y la tarjeta ilustrada pesa más que el párrafo | 3 pasos con número, título, 1 línea y mini-pantalla con estados reales |
| **Una metáfora** recorre la página (el hilo) | Sí. El hilo aparece en el hero, en los pasos, en el seguimiento y hasta en el subrayado | La wincha de horas (abajo) |
| Ritmo y aire: etiqueta pequeña, titular de dos tonos con acento subrayado, fondos alternados, un bloque oscuro | Sí. Mucho espacio vertical (≈ 120–160 px por sección) y tarjetas de radio ≈ 24 px | Tokens `--sec-y`, `.titular` + `<Acento>`, papel/cielo/arena/noche |
| Color con propósito, varios acentos | Sí, pero su paleta es de marca y fiesta | 4 acentos, uno por significado (calma, ámbar, ladrillo, pizarra) |
| Pruebas con mini-UI y tarjetas de dato con cifra grande | Sí | «Lo peor tiene tope» (30 USDC + barra) y 3 tarjetas de dato |

### Dinamismo e identidad de la referencia
- **El movimiento que enseña:** el flujo discontinuo que corre por el hilo (dice «la plata está viajando»), los nudos que aparecen con *pop* cuando un paso se cumple, las líneas que se dibujan al entrar (enseñan el orden de los pasos), las filas que entran una a una con destello (dicen «acaba de llegar») y las barras de ancho animado (proporción).
- **El que adorna:** el sello que gira, el *marquee* de logos (60–85 s), varios hilos corriendo a la vez en el hero. Comunican energía, no estado.
- **Qué lo hace reconocible:** una sola metáfora hecha movimiento (el hilo), un sistema de microinteracciones constante (0.16–0.24 s, leve *transform* al apuntar y al presionar) y un set cromático con carácter.
- **Lo que no nos sirve:** varios bucles visibles a la vez. La persona de Awanta puede llegar ansiosa (le acaban de robar la laptop); el movimiento constante sube la carga cognitiva y se lee como urgencia.

## 2. La metáfora: «La wincha de horas»
Opciones evaluadas:
1. **Reloj de arena como hilo:** ya existe como símbolo, pero es un objeto, no una línea; no conecta secciones.
2. **El baúl y su cerradura:** habla de guardar, no de esperar ni de frenar; tiende al candado frío que el PRD evita.
3. **La palabra que se estira como wincha (cinta métrica):** **elegida.**

**Qué es:** la cola de «Awantaaa» desenrollada como una wincha (así le decimos en Perú a la cinta métrica). Cada marca es una hora; cada 6 horas, una marca alta. Nace del producto: la regla central es *cuánto* espera algo, y la wincha mide eso sin una palabra técnica.

**Cómo conecta (no adorna):**
| Dónde | Qué dice la wincha |
|---|---|
| Hero, «Pruébalo» | 20 USDC → barra calma corta (sale al instante). 1,500 USDC → se desenrolla en 12/24/72 marcas |
| Etiqueta de cada sección | Un tramo vertical de wincha baja desde la sección anterior hasta el número (escritorio): es el hilo de la página |
| Cómo funciona | Une los números 1 → 2 → 3; en el paso 3 el pin ladrillo la corta |
| Míralo en acción | La espera avanza (la última hora late); al frenar, se apaga y el pin la corta |
| Lo peor tiene tope | El baúl como barra: un tramo calma (30 hoy) y el resto con marcas ámbar (espera 24 h) |
| Titulares | La palabra de acento va subrayada con una wincha |
| App | Progreso del onboarding (números unidos por wincha), «Lo grande espera» en P3, las «a» de P4 |
| Cierre | «Awanta.» sin «a»: la wincha se enrolla |

## 3. Lenguaje de movimiento
**Regla madre: el movimiento explica un estado; no entretiene.** Máximo **un** movimiento ambiental continuo visible a la vez. Todo lo demás ocurre **una vez**: al entrar en pantalla o al interactuar. Con `prefers-reduced-motion`, todo queda en su estado final, quieto.

| Token | Valor | Curva | Se usa para |
|---|---|---|---|
| `--mov-instante` | 160 ms | `--curva-instante` (.2,.8,.2,1) | Lo que respondes tú: botón que se levanta 1 px y se hunde (scale .98), tarjeta que sube 2 px, segmentos, freno |
| `--mov-calma` | 600 ms | `--curva-calma` (.16,1,.3,1), sin rebote | Lo que aparece: números con *pop*, filas de mini-pantallas, cambio de color espera → calma |
| `--mov-espera` | 1200 ms | `--curva-espera` (.45,0,.25,1), constante | Lo que tarda a propósito: la wincha que se desenrolla, la palabra que se estira |
| `--mov-sello` | 350 ms | `--curva-sello` (.3,1.6,.5,1) | El único rebote: el sello de jebe FRENADO |
| `--mov-tic` | 2400 ms | `--curva-espera`, bucle | **El único ambiental:** la hora que se está yendo late en la wincha del panel de «Míralo en acción», solo mientras la sección está en pantalla (`data-en-vista`) y hasta frenar |
| `--mov-paso` | 140 ms | — | Desfase entre elementos de una misma entrada |

**Qué se mueve y por qué**
- **La espera avanzando:** wincha que se desenrolla (cuánto espera) y hora que late (sigue corriendo). En P4, las «a» se apagan una a una (ya existía).
- **La palabra estirándose:** una vez al entrar y cada vez que cambias monto o baúl (ya existía).
- **El freno hundiéndose:** canto de botón físico que baja 4 px (ya existía).
- **El corte:** al frenar, las marcas se apagan, cae el pin ladrillo y el panel pasa de ámbar a calma.
- **El recibo cayendo con sello:** sube 8 px y el sello cae una vez (ya existía).
- **Los 3 pasos:** al entrar, los números aparecen (1, 2, 3) y la wincha que los une se dibuja de izquierda a derecha; en móvil baja en vertical.

Sin bucles en la landing salvo el `tic`. En la app, el único ambiental sigue siendo el círculo «Respira» de P5 (pantalla aparte). Verificado con Playwright: en modo normal solo `tic` corre en bucle; con `reducedMotion: "reduce"`, 0 elementos ocultos y 0 animaciones corriendo.

Implementación: `src/styles/tokens.css` (tokens), `src/app/globals.css` (`.dibuja`, `.pop`, `.fila`, `.tic`, microinteracciones), `src/components/wincha.tsx` (`<Wincha>`, `<Numero>`, `<Etiqueta>`, `<Acento>`, `useEnVista`) y `src/components/reveal.tsx` (entrada única; ahora también se muestra si se pasó de largo con scroll rápido o con un salto de ancla).

## 4. Tokens nuevos (v3)
```css
/* Acentos: uno por significado */
calma (#1F5C55) = sale / a salvo / tope   ámbar (#704708 texto, #D9A03F marcas) = espera
ladrillo (#A3443A) = SOLO frenar           pizarra (#2F4C7A) = SOLO Modo práctica
--arena-25 #FBF8F2   --noche #111413   --noche-2 #1D2120   --noche-borde #343A38   --noche-txt-2 #C9CDC8
--wincha-tick #D9A03F (decorativo)   --wincha-vacia #CDCFCA (decorativo)
/* Ritmo (múltiplos de 8) */
--sec-y: 72px (móvil) · 112px (≥ 768) · 144px (≥ 1200)
--gap-titulo 24px · --gap-bloque 48/64/72px · --gap-tarjeta 24px
/* Tarjetas */
--radius-card 24px · --radius-card-sm 20px · --shadow-soft · --shadow-lift
/* Movimiento: ver §3 */
```
Clases: `.seccion`, `.contenedor` (1200 px, gutter 16/32 px), `.tarjeta`, `.tarjeta-toque`, `.tarjeta-noche`, `.titular` (+ `.titular-app`), `.acento`, `.bajada` (máx. 40 ch), `.etiqueta`, `.numero`, `.wincha`, `.paso-hilo`, `.telefono`, `.burbuja`, `.pregunta`. `.card` de la app pasa a radio 20 px y `--shadow-soft`.

**Contraste (AA) de los pares nuevos:** ámbar texto sobre blanco 8.1, sobre cielo 5.9, sobre espera-100 6.9 · calma sobre blanco 7.7, sobre papel 7.1 · cifra «24 h» (#8A5A10) sobre blanco 5.9 · ámbar claro sobre noche 11.4 · papel sobre noche-2 14.9 · texto secundario oscuro 10.1–11.5 · tinta-700 sobre arena-25 8.7. Las marcas de la wincha (2.1:1) son decorativas y siempre van con el dato en texto.

## 5. Antes / después por sección (390 px)
Palabras visibles: sin `aria-hidden`, sin `sr-only`, sin lo plegado y sin el rótulo superior. «Visuales» = elementos decorativos (ilustraciones, mini-pantallas, winchas, números) de ≥ 1,200 px². Medido con Playwright sobre el build de producción; el «antes» es el commit `ad96e46`.

| Sección | Antes: palabras / visuales / controles | Después: palabras / visuales / controles |
|---|---|---|
| Hero + Pruébalo | 73 / 2 / 8 | 63 / 3 / 8 |
| 01 Cómo funciona (nueva) | — | 49 / 8 / 0 |
| 02 Míralo en acción (antes «Sábado») | 89 / 0 / 1 | 63 / 2 / 1 |
| 03 Lo peor tiene tope (antes dentro del comprobante) | 155 / 1 / 2 («Lo que queda escrito») | 42 / 1 / 0 |
| 04 Por qué confiar (nueva) | — | 48 / 0 / 1 |
| 05 Lo que no hace (bloque oscuro) | (dentro del comprobante) | 49 / 3 / 1 |
| 06 Preguntas | 128 / 0 / 1 | 35 / 5 / 6 |
| Cierre | 60 / 2 / 2 | 60 / 3 / 2 |
| **Landing completa** | **535 / 6 / 17** | **439 / 26 / 22** (−18 % palabras, ×4 visuales) |
| P1 · O2 · O3 · P3 · P4 · P5 | 72 · 44 · 81 · 126 · 57 · 72 palabras | **idénticas**; controles idénticos (6 · 4 · 6 · 10 · 5 · 5) |

Lo que importa no es solo el total: ya no hay párrafos de más de 2 líneas en la landing. El texto corrido se reemplazó por mini-pantallas con números y estados (sale al instante, espera, frenado, guardado). Las preguntas suben de 1 a 6 controles porque cada respuesta pasa detrás de su propia tarjeta plegable (las 5 preguntas siguen a la vista).

## 6. Qué cambió por sección
- **Hero (cielo):** la palabra intacta. Etiqueta, titular de dos tonos «Aguanta. Espérate un **toque.**» y una línea. «Pruébalo» es una tarjeta amable (radio 28) donde el resultado se ve antes de leerse: icono y fondo calma o ámbar y la wincha que se desenrolla.
- **01 Cómo funciona (papel):** 3 pasos (Guardas · Lo grande espera · Si no fuiste tú, frenas) con número calma/ámbar/ladrillo, conector de wincha y mini-pantallas: app de pagos → baúl; 20 USDC al instante vs 1,500 USDC con 24 marcas; wincha cortada + sello FRENADO.
- **02 Míralo en acción (cielo):** el diálogo del sábado es ahora un teléfono con el chat de Telegram. El ladrillo «No fui yo, frenar» funciona (Modo práctica). Al lado, el panel con la espera latiendo; al frenar: respuesta en calma, wincha cortada y el recibo con sello cae en el hueco punteado.
- **03 Lo peor tiene tope (papel):** «30 USDC» gigante en calma, una línea y el baúl como barra (30 hoy · 2,450 esperan 24 h).
- **04 Por qué confiar (arena):** 3 tarjetas de dato: **24 h** para arrepentirte · **Nunca** Awanta mueve tu plata (PRD §3, literal) · **Abierto** el código, con «Ver el código».
- **05 Lo que no hace (noche):** 3 tarjetas oscuras con las 3 limitaciones principales y «Ver 3 cosas más que no hace» (las 6 de PRD §9 siguen en la página).
- **06 Preguntas (papel):** 5 tarjetas plegables + «Ver 4 preguntas más».
- **Cierre (cielo):** «Awanta.» sin «a», «Pruébalo sin **dinero.**», CTA y la tarjeta Modo práctica (`#modo-practica`). Una wincha quieta cierra la página.
- **App (sin texto ni controles nuevos):** P1 con titular de dos tonos y pasos plegados con números de color. O2–O8: progreso como números unidos por la wincha, titulares `.titular-app`, tarjetas de radio 20, burbuja de Telegram en O6 y el baúl con check en «Listo». P3: «Puedes sacar hoy» y «Lo grande espera» como tarjetas de dato (cifra calma / ámbar + barra / wincha), retiro en espera con icono en círculo y botones de acción con icono en círculo. P4: rótulo de estado como píldora y contador en tarjeta amable. P5: tarjetas amables, titular en el mismo sistema y pasos de «Qué hacer ahora» con números. La interfaz `VaultClient` y la lógica mock no cambian.

## 7. Decisiones para el equipo
1. **¿«Wincha» como nombre interno de la metáfora?** No aparece en la interfaz; si gusta, podría ser parte del pitch («cada marca es una hora»).
2. **Preguntas plegadas:** las 5 preguntas se ven, pero las respuestas van detrás de un toque. La alternativa es dejar abierta «¿Es dinero real?».
3. **Tarjeta «Nunca»:** es literal según el PRD («Awanta nunca puede mover la plata del usuario»). Cuando haya programa real, debe seguir siendo verdad y verificable.
4. **El `tic` ambiental:** es el único bucle. Si en pruebas con 3–5 personas alguien lo lee como urgencia, se quita y la wincha queda quieta.
5. **Capturas:** la captura de página completa de Chromium no repinta capas con `clip-path` animado fuera de pantalla. `scripts/screenshots.cjs` fija el estado final antes de capturar (el mismo que ve quien hace scroll).
