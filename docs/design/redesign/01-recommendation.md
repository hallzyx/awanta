# 01 · Recomendación: **C «Awantaaa» como idea, B «El comprobante» como prueba**

> Lee antes `00-critique.md` y `02-directions.md`. Las maquetas están en `direccion-*.html` y las capturas en `screenshots/`.

## La decisión en una línea
**La idea memorable de Awanta es su propio nombre estirado: cada «a» es una hora de espera.** Es lo único que ninguna otra fintech puede copiar, y explica la regla central del producto (lo pequeño sale y lo grande espera) sin una sola palabra técnica. A eso le sumamos **el comprobante** de B como lenguaje de prueba (P6 y la sección de confianza), porque la voz sola no da evidencia. **La palanca de A se descarta.**

## Por qué C es la más memorable
- **Nace del nombre.** El jurado recuerda «la app donde la palabra se estira». A (palanca) y B (recibo) son estilos que otro equipo podría usar; «Awantaaaa» solo lo puede decir Awanta.
- **Es un demo en un toque.** En el pitch: tocar «20 USDC» y la palabra se cierra en «Awanta.»; tocar «1,500» y se estira 24 «a»; tocar «Estricto» y se va hasta el borde. En tres segundos se entiende el producto entero.
- **Resuelve la crítica de raíz.** La voz peruana deja de ser un dato escondido en el CTA final y pasa a ser el titular. «Aguanta. Espérate un toque.» se dice en voz alta en el pitch.

## Por qué es la más empática
**Camila (miedo de fondo, vergüenza de no entender).**
- No tiene que aprender «timelock», «delay» ni «24 h de espera de seguridad»: *ve* la espera como algo que se dice con cariño entre patas. La espera es una voz que se alarga y se calma (decrece y termina en punto), no un candado.
- Su peor minuto (P4) no se vuelve más ruidoso: ahí la palabra baja de volumen (ver plan). La marca grita en la bienvenida y susurra en la emergencia, como pide `01-brand.md`.
- El diálogo del sábado le muestra **exactamente** qué le llegará por Telegram y qué botón tocar. Es ensayo emocional: cuando le pase de verdad, ya lo vivió.

**Don Julio (letra chica, miedo a apretar algo).**
- La interacción firma son **botones grandes de toque** (46–60 px), no un arrastre (A) ni un gesto fino. Nada se «jala», nada se mantiene presionado en la landing.
- «Cada "a" es una hora» se entiende sin leer números; la frase de debajo («1,500 USDC espera 24 h: sale mañana a las 11:41 p. m.») le da la hora exacta en palabras.
- Bricolage en tamaño de texto es abierta y legible; la tipografía condensada se usa solo en titulares grandes.

**Por qué no A.** El arrastre es la idea firma y es justo lo que Don Julio no hará. La metáfora de auto y persecución («tu plata se está yendo») mete tensión en la primera pantalla, y la palanca solo habla del susto, no del ahorro tranquilo. *Lo que rescatamos de A:* el número gigante de «Lo peor que puede pasar hoy» (es excelente) y el subrayado ámbar del tagline.

**Por qué B no es la principal.** Es la más calmada y confiable, pero el recibo se asocia a **gastar**, y su mono y su manuscrito cansan en párrafos y en móvil (los botones caen bajo el primer pantallazo). *Lo que rescatamos de B:* todo el lenguaje de comprobante para P6, el bloque de confianza de la landing y la línea «LO PEOR QUE PUEDE PASAR HOY 30.00» con doble raya en P3. El sello FRENADO entra en P6 como recompensa.

> **Síntesis en una frase:** *Awanta habla (C) y deja constancia (B).* La voz es para la bienvenida y la explicación; el comprobante es para la prueba y el recibo; el ladrillo sigue siendo solo para frenar.

---

## Plan de cambios

### Qué sale
- Hero con texto a la izquierda y tarjeta de teléfono flotante a la derecha.
- Fraunces itálica + subrayado dibujado como gesto de marca. **Fraunces sale de los titulares.**
- Eyebrows verdes en mayúsculas sobre cada sección (patrón SaaS).
- Las tres tarjetas de «Cómo funciona» → las reemplaza el estirón.
- La rejilla de tres presets → el estirón en la landing; en P2 cada preset muestra su propia línea de «a».
- La línea de tiempo vertical de Camila → el diálogo del sábado.
- Las dos columnas «Qué puede / Qué NO puede» y el bloque verde oscuro «No te pedimos que nos creas» → un solo comprobante grande con partidas y «NO INCLUYE».
- La caja verde del CTA final → «Awanta.» gigante con punto final.
- El círculo con reloj de arena + la píldora «Retiro en espera» apilados en P4 (es decoración redundante).

### Qué se queda
- Todo el copy del PRD y del copy deck (P1, P4, P5, P6 al pie de la letra).
- Ladrillo `#A3443A` solo para frenar; ámbar para la espera; calma `#1F5C55` para «frenado / a salvo».
- Banner y píldoras de **Modo práctica** en azul pizarra, en el primer pantallazo y en cada ejemplo.
- El contador grande con hora exacta en P4; el «Respira» con círculo de respiración y el hold de 3 s en P5.
- Figtree como fuente de UI (ya está cableada en `app/src/app/layout.tsx`; cambiarla no paga).
- El símbolo del baúl con reloj de arena (el wordmark pasa de Fraunces a Bricolage 800).

### Tokens nuevos (agregar en `app/src/styles/tokens.css`, sin borrar los existentes)
```css
/* Voz (C) */
--cielo:        #DCDDD9;  /* fondo landing y P1: «panza de burro». Tinta encima 13.6:1 */
--cielo-2:      #CDCFCA;  /* bordes de controles sobre papel */
--papel:        #F6F5F1;  /* fondo de app P2–P6 (más claro y neutro que arena-50) */
--tinta-900:    #111413;  /* reemplaza #1C2826 en titulares */
--espera-a-ini: #8A5A10;  /* primera «a» del estirón */
--espera-a-fin: #D9A03F;  /* última «a» (decorativa, aria-hidden) */
--espera-txt:   #704708;  /* texto ámbar sobre papel: 7.4:1 */
/* Prueba (B) */
--recibo-bg:    #FFFDF7;
--recibo-raya:  #B9B6AE;  /* reglas discontinuas */
--sello:        var(--frenar-600);
/* Tipografía */
--font-display: "Bricolage Grotesque", var(--font-ui);  /* opsz 96, wdth 75, wght 700–800 */
--font-recibo:  "IBM Plex Mono", ui-monospace, monospace; /* solo recibos, códigos y montos de recibo */
--display-xxl:  clamp(84px, 15vw, 228px);  /* la palabra */
--display-xl:   clamp(40px, 4.6vw, 72px);  /* titulares orales */
--tracking-display: -0.01em;
--radius-pill:  999px;     /* botones de la landing */
```
Google Fonts: `Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800` e `IBM+Plex+Mono:wght@400;600;700` (con `next/font/google`, variables `--font-bricolage` y `--font-plex-mono`).

### Componente nuevo: `<Estiron horas={n} />` (`app/src/components/estiron.tsx`)
- Muestra «Awanta» + `n` «a» con tamaño decreciente (`0.8em × (1 − 0.6·t)`) y color interpolado `--espera-a-ini → --espera-a-fin`, más el punto final.
- Se ajusta al ancho: si no cabe en la línea, las «a» pasan a una segunda línea y se escalan (misma lógica que en `direccion-c.html`, recalculando tras `document.fonts.ready` y en `resize`).
- `role="img"` + `aria-label="Awanta: este retiro espera {n} horas"` / «sale al instante».
- Prop `size="hero" | "inline"`: *hero* para la landing y P1; *inline* (32 px, sin la raíz «Awant», solo las «a» restantes) para P2 y P4.
- Sin animaciones en bucle. Con `prefers-reduced-motion` no hay transición de tamaño.

### Landing (nuevo orden)
1. **Hero:** banner Modo práctica, la palabra (`Estiron size="hero"`), «Aguanta. Espérate un toque. *Lo grande no sale de golpe.*», el párrafo de posicionamiento, [Probar sin dinero] [Crear mi baúl] y el panel «Pruébalo: cada "a" es una hora de espera» (monto × preset).
2. **El diálogo del sábado** (fondo papel): guion Awanta/Camila con el botón ladrillo «No fui yo, frenar» funcionando en Modo práctica.
3. **Lo que queda escrito** (fondo azulejo opcional, o papel): comprobante grande de B con partidas, «LO PEOR QUE PUEDE PASAR HOY 30.00 USDC» (número gigante heredado de A), «Awanta mueve tu plata … NUNCA», «NO INCLUYE: auditoría externa · protege solo lo que está dentro del baúl · lo que sale al instante no se frena» y [Ver el código] [Ver prueba pública].
4. **Preguntas** como conversación: pregunta en display de 28 px y respuesta en texto. Se puede quedar el acordeón si no hay tiempo.
5. **Cierre:** «Awanta.» a 228 px con punto, «Pruébalo sin dinero», rótulo Modo práctica.

### Pantallas P1–P6
| Pantalla | Cambio |
|---|---|
| **P1 Bienvenida** | La palabra en tamaño hero sobre `--cielo`, que se estira una sola vez al entrar (24 «a», 1.2 s, sin bucle) y se queda quieta. Copy del PRD intacto. Botones píldora. |
| **P2 Crear baúl** | Cada preset muestra su línea de «a» (`Estiron size="inline"` con 12/24/72). El preset se elige con tarjetas en **lista vertical**, no en rejilla de tres. Modo simple: la frase («Sale poco, espera 3 días») por encima de las «a». |
| **P3 Panel** | Saldo en Bricolage 800. «Lo peor que puede pasar hoy» como **línea de comprobante** (mono, doble raya, 30.00 a la derecha). Botones Recibir · Sacar · Llevar a soles sin cambios. |
| **P4 Retiro en espera** | Se quita el círculo con reloj de arena y la píldora. Arriba: «1,500 USDC a Mi Binance (…7Kq2)». Contador grande en Bricolage. **Debajo del contador, `Estiron size="inline"` con las «a» que quedan** (23 «a» = 23 h; una se apaga cada hora real, o cada 2.5 s en Modo práctica), `aria-hidden` porque el texto ya dice la hora. Botón ladrillo intacto. **Volumen bajo:** las «a» a 32 px, nunca gigantes aquí. |
| **P5 Poner todo a salvo** | Sin «a» (aquí no hay espera). «Respira. Tu plata sigue siendo tuya.» en Bricolage 700. Círculo de respiración y hold de 3 s intactos. |
| **P6 Recibo** | Comprobante de B: papel `--recibo-bg`, Plex Mono, reglas discontinuas, borde dentado (máscara CSS de `direccion-b.html`), **sello «FRENADO · hora · por quién»** en ladrillo que cae una vez (0.35 s). [Compartir recibo] [Ver prueba pública]. El rótulo Modo práctica se imprime como una línea del recibo y además como píldora. |

### Orden de implementación (~4 h, una persona)
| # | Bloque | Tiempo | Criterio de «terminado» |
|---|---|---|---|
| 1 | Fuentes + tokens nuevos en `layout.tsx` y `tokens.css`; titulares de Fraunces → Bricolage; wordmark | 30 min | Todo compila; ningún titular en serif. |
| 2 | `<Estiron>` con ajuste de ancho, `aria-label`, `reduced-motion` y tamaño *inline* | 50 min | Probado a 390 y 1440 con 0, 12, 24 y 72 h. |
| 3 | Hero de la landing + panel «Pruébalo» (reemplaza `landing-demo.tsx` y la sección de presets) | 50 min | Primer pantallazo como `direccion-c-1440.png`; CTA visible a 390 px. |
| 4 | Diálogo del sábado (reemplaza la línea de tiempo) | 30 min | El botón frena en Modo práctica y anuncia con `aria-live`. |
| 5 | Comprobante: componente `<Recibo>` compartido por P6 y la sección 3 de la landing, más el sello | 45 min | P6 y la landing usan el mismo componente. |
| 6 | P4 (quitar decoración y añadir las «a» inline) y P3 (línea «lo peor») | 20 min | Capturas P4/P3 a 390 px. |
| 7 | QA: contraste, teclado, lector de pantalla en la palabra, capturas | 15 min | Ningún par de texto < 4.5:1; las «a» no se leen sueltas. |

**Si solo hay 2 h:** bloques 1, 2, 3 y 5. El estirón y el recibo son lo que se ve en el video del demo.

**Coordinación:** el código de `app/` lo está terminando otro agente. Este plan empieza **después** de su cierre, en una rama propia, y toca sobre todo `layout.tsx`, `tokens.css`, `app/page.tsx`, `landing-demo.tsx`, `presets.tsx`, `countdown.tsx` y `recibo/[id]/page.tsx`.

---

## Decisiones que necesita el equipo
1. **¿Aprobamos «Aguanta. Espérate un toque.» como titular?** Convierte en titular la decisión abierta del PRD §2.4 (usar «awanta» como palabra de la espera). El tagline «Tu plata, con freno de mano» pasaría a OG, meta y pitch.
2. **¿Fondo gris «panza de burro» en la landing y P1?** La alternativa segura es usar `--papel` en todas partes y perder la textura limeña. Recomiendo gris solo en la landing y P1.
3. **Prueba de 5 minutos con 3–5 personas:** ¿«Awantaaaa» se lee como «espérate» o como un grito? Si más de 1 de 5 lo lee como alarma, se baja el contraste de las «a» y se quita el estirón de P4.
4. **¿Las «a» en P4 se apagan en tiempo real?** Es lindo y es más código; la alternativa es mostrarlas estáticas.
5. **¿Fraunces sale del todo** (incluido el wordmark)? Recomiendo sí, por coherencia; el SVG del logo se regenera con Bricolage 800.
6. **¿Hay 4 horas antes del corte?** Si no, la versión de 2 h está arriba.
