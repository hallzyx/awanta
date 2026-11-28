# 02 · Tres direcciones

> Pregunta guía: **¿cuál es la UNA idea memorable de Awanta?** Cada dirección responde distinto. A responde «un gesto», B responde «un documento» y C responde «una palabra».
> Maquetas: `direccion-a.html`, `direccion-b.html`, `direccion-c.html` (abrir en el navegador; `#frenado`, `#estricto`, `#chico` fuerzan estados). Capturas en `screenshots/`.
> Reglas que respetan las tres: vocabulario oficial (baúl, frenar, espera, cuenta de rescate), nunca «seguro/garantizado», rótulo de Modo práctica visible en el primer pantallazo **y** en cada ejemplo interactivo, solo modo claro, contraste AA (medido abajo), `prefers-reduced-motion` respetado y el ladrillo `#A3443A` reservado para la acción de frenar.

---

## A · «Jala el freno» (el gesto)

**Concepto.** El tagline ya existe: «Tu plata, con freno de mano». Esta dirección lo vuelve objeto. La landing es una pista donde un retiro de 1,500 USDC avanza hacia la puerta, y a la derecha hay una palanca de freno de mano que se jala con el dedo. Awanta no se explica: se **siente** en la mano.

| | |
|---|---|
| **Paleta** | Concreto `#EDEAE3` (fondo), asfalto `#171C1B` (tinta y pista), ámbar señal `#E2A32F` (línea de pista y subrayado, decorativo), texto ámbar `#7F520C`, ladrillo `#A3443A` **solo en el mango de la palanca**, calma `#1F5C55` (estado frenado), práctica `#2F4C7A/#E6ECF5`. |
| **Tipografía** | **Archivo** (variable, eje de ancho 62–125): titulares en 66 % de ancho y peso 850, como rotulación vial; el texto en 100 %. Una sola familia. |
| **Interacción firma** | Palanca SVG que se arrastra hacia arriba con dientes de trinquete que se encienden en ámbar y un «clic» visual por diente. También se activa con un toque, Enter o Espacio (es un `<button>`). Al frenar, el ticket regresa al baúl, se pone verde calma y el estado dice «Frenado. Tu plata no se movió.». |
| **Estructura** | 1) Hero = el gesto (titular + pista + palanca, todo en el primer pantallazo). 2) «Lo peor que puede pasar»: un número de 290 px («30») con barra de proporción y un selector de presets tipo palanca de cambios (T·E·S). 3) La historia de Camila como «grabación» de la pista. 4) Qué NO hace. 5) Prueba pública. Se eliminan las tres tarjetas de «Cómo funciona» y la tabla de presets. |
| **Riesgo** | **Accesibilidad:** el arrastre es un gesto motor fino; la ruta de toque o teclado lo resuelve, pero la idea firma depende de algo que Don Julio quizá no haga. **Calma:** la metáfora de auto (pista, puerta, persecución) agrega tensión: «tu plata se está yendo» es dramático para la primera pantalla. **Confianza:** una palanca «juguete» puede trivializar el dinero. **Marca:** el freno solo cubre el momento del susto, no el ahorro tranquilo (el 95 % del tiempo). |

Capturas: `screenshots/direccion-a-1440.png`, `-390.png`, `-frenado-1440.png`, `-frenado-390.png`, `-jalando-*.png`, `-1440-full.png`, `-390-full.png`.

---

## B · «El comprobante» (el documento)

**Concepto.** Camila y Don Julio ya confían en un papel: el voucher de Yape y la boleta de la bodega. Toda la landing es un comprobante térmico que sale de una ranura sobre un mostrador de azulejos, con anotaciones a mano en lapicero azul al margen. La confianza no se promete: **queda impresa**.

| | |
|---|---|
| **Paleta** | Azulejo verde agua `#D3E3DD` con fragua `#F2F6F4` (mostrador de bodega o botica, sin folclorismo), papel térmico `#FFFDF7`, tinta `#1A1C1B`, gris térmico `#4F5452`, lapicero `#1C3E9C` (solo anotaciones), espera `#8A5A10/#F7EBD3`, sello ladrillo `#A3443A` (solo el sello FRENADO), práctica `#2F4C7A`. |
| **Tipografía** | **IBM Plex Mono** (comprobante, montos, titulares), **IBM Plex Sans** (texto largo), **Kalam** (anotaciones a mano, nunca información crítica). |
| **Interacción firma** | **El sello.** Un aviso de retiro pegado con cinta y un sello de jebe «FRENAR». Al tocarlo, cae un sello «FRENADO · 11:43 P. M. · POR CAMILA» con textura de tinta, el estado cambia a «NO SALIÓ» y se imprime una línea nueva: «+ Recibo AWT-7KQ2». Además, el comprobante del hero «se imprime» al cargar (revelado por pasos). |
| **Estructura** | 1) Hero = el comprobante (titular, partidas «Lo pequeño… sale al instante / Lo grande… espera 24 h / Awanta mueve tu plata… NUNCA», total «LO PEOR QUE PUEDE PASAR HOY 30.00», botones y código de barras). 2) El aviso y el sello. 3) Presets como tres boletas distintas. 4) «NO INCLUYE» (qué no hace) como letra chica honesta y legible. 5) Prueba pública como el código del comprobante. |
| **Riesgo** | **Accesibilidad:** el monoespaciado cansa en párrafos y el manuscrito es difícil para baja visión (por eso se limita a notas decorativas, `aria-hidden`, y su contenido se repite en el texto). En móvil el comprobante es largo y los botones caen bajo el primer pantallazo. **Calma:** alta; el papel es familiar. **Confianza:** alta, pero un recibo también se asocia a **gastar**, no a guardar. **Marca:** es memorable como estilo, pero otra fintech podría copiarlo; no nace del nombre. |

Capturas: `screenshots/direccion-b-1440.png`, `-390.png`, `-frenado-1440.png`, `-frenado-390.png`, `-1440-full.png`, `-390-full.png`.

---

## C · «Awantaaa» (la palabra)

**Concepto.** El nombre ya es la interfaz. «Awanta» es «¡aguanta!» dicho en la calle, y cuando lo dices largo («awantaaaa…») estás pidiendo **tiempo**. Aquí **cada «a» es una hora de espera**: un retiro grande estira la palabra y uno chico la deja corta, con punto final («Awanta.»). La espera deja de ser un número frío y pasa a ser una voz que se alarga y se apaga con calma.

| | |
|---|---|
| **Paleta** | Cielo «panza de burro» `#DCDDD9` con grano de neblina (el gris de Lima, sin postal), papel `#F6F5F1`, tinta `#111413`, ámbar de la espera en degradado por letra `#8A5A10 → #D9A03F` (las «a» decorativas), texto ámbar `#704708`, ladrillo `#A3443A` solo en «No fui yo, frenar», calma `#1F5C55` para «Frenado», práctica `#2F4C7A/#E6ECF5`. |
| **Tipografía** | **Bricolage Grotesque** (variable: opsz 12–96, ancho 75–100). Pesada y condensada en la palabra gigante (228 px) y en los titulares orales; abierta y legible en el texto. Tiene trampas de tinta y rarezas que la hacen sonar *dicha*, no *impresa*. |
| **Interacción firma** | **El estirón.** Panel «Pruébalo: cada "a" es una hora de espera» con dos controles: monto (20 / 300 / 1,500 USDC) y preset (Tranquilo 12 h / Equilibrado 24 h / Estricto 72 h). Con 20 USDC la palabra se cierra en «Awanta.» y dice «sale al instante». Con 1,500 en Equilibrado aparecen 24 «a» que decrecen en tamaño y se aclaran. En Estricto son 72 «a» comprimidas en una línea larguísima. La palabra se ajusta al ancho (en móvil las «a» bajan a una segunda línea) y tiene `aria-label` («Awanta: este retiro espera 24 horas»); las «a» son decorativas. |
| **Estructura** | 1) Hero = la palabra + «Aguanta. Espérate un toque. Lo grande no sale de golpe.» + CTA + el estirón (que reemplaza las tres tarjetas de «Cómo funciona» **y** la tabla de presets). 2) **El diálogo del sábado**: la historia de Camila como guion en tipografía grande (Awanta por Telegram → «¿No fuiste tú? Frénalo aquí.» → botón ladrillo → «Ya está. Frenado. Tu plata no se movió.»). Reemplaza la línea de tiempo. 3) Lo que queda escrito (recibo, código abierto, qué NO hace). 4) Preguntas como conversación. 5) Cierre: «Awanta.» con punto final. |
| **Riesgo** | **Lectura:** «aaaaa» también puede leerse como un **grito**. Lo mitigan el tamaño decreciente, el ámbar que se aclara, las minúsculas y el punto final (cadencia de voz que baja, no que sube), pero hay que probarlo con 5 personas. **Accesibilidad:** las «a» finales tienen bajo contraste (1.7:1), lo que se permite porque son decorativas y el dato real está en texto; un lector de pantalla no debe leer «a a a a». **Calma:** el gris puede sentirse triste o apagado si se usa en pantallas de la app (se limita a la landing y P1). **Confianza:** es la menos «documental»; necesita apoyarse en el recibo para la prueba. |

Capturas: `screenshots/direccion-c-1440.png`, `-390.png`, `-chico-1440.png` («Awanta.»), `-estricto-1440.png` (72 «a»), `-frenado-1440.png`, `-frenado-390.png`, `-1440-full.png`, `-390-full.png`.

---

## Contrastes medidos (WCAG 2.x)

| Par | Ratio | Uso |
|---|---|---|
| A · tinta `#171C1B` / concreto `#EDEAE3` | 14.35 | texto |
| A · texto ámbar `#7F520C` / concreto | 5.61 | texto |
| A · ámbar `#E2A32F` / asfalto `#171C1B` | 7.81 | texto sobre ticket |
| Blanco / ladrillo `#A3443A` | 6.10 | botón frenar (las tres) |
| Práctica `#2F4C7A` / `#E6ECF5` | 7.26 | rótulo (las tres) |
| B · tinta `#1A1C1B` / papel `#FFFDF7` | 16.84 | texto |
| B · gris `#4F5452` / papel | 7.58 | texto secundario |
| B · lapicero `#1C3E9C` / azulejo `#D3E3DD` | 7.12 | anotaciones |
| B · sello `#A3443A` / papel | 5.99 | sello FRENADO |
| C · tinta `#111413` / cielo `#DCDDD9` | 13.58 | texto |
| C · tinta-3 `#4C5250` / cielo | 5.85 | texto secundario |
| C · ámbar texto `#704708` / papel `#F6F5F1` | 7.42 | «Sale mañana a las…» |
| C · «a» inicial `#8A5A10` / cielo | 4.33 | decorativo (≥ 3:1 en texto grande) |
| C · «a» final `#D9A03F` / cielo | 1.70 | **solo decorativo**, `aria-hidden` |
