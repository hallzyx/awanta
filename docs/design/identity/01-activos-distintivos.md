# Awanta · Territorios y activos distintivos

## 1. Tres territorios explorados

Maquetas: `identity-a.html`, `identity-b.html`, `identity-c.html`. Capturas en `screenshots/identity-{a,b,c}-{1440,390}.png`.

### A · «La Tapa» (objeto + forma) → **elegido**
- **Idea:** todo el sistema sale de la tapa curva del baúl. Las tarjetas importantes, el saldo, la cuenta regresiva y el botón de mantener presionado tienen la parte de arriba en arco. Color lúcuma (la fruta peruana, cálida y nada de «neón») sobre crema, con tinta café. Titulares en Fraunces suave.
- **Riesgo de leerse genérico:** medio-bajo. Los arcos se usan en marcas de producto de consumo (D2C), pero **ninguna app de pago o cripto de LatAm los usa**. El crema con serif puede parecer «marca de café de especialidad» si se pierde la lúcuma.
- **Riesgo de dar miedo:** bajo. Nada parpadea; el rojo grana aparece solo en el botón de frenar.
- **Riesgo de casino cripto:** nulo. No hay oscuro, neón, degradados ni monedas.
- **Parecido con otra marca:** el naranja de Naranja X o el de Rappi es saturado y vivo; la lúcuma es apagada y cremosa, y va casi siempre junto al café. Se distingue con claridad.

### B · «El Cuaderno» (cultura + voz)
- **Idea:** el cuaderno de la bodega, donde se apunta todo. Papel rayado con margen rojo, letra a mano (Caveat), tinta azul de lapicero, nota amarilla y sello de comprobante. El «registro público» se vuelve «todo queda apuntado».
- **Lo mejor:** es una metáfora cultural profunda (el fiado, la confianza del barrio) y el **sello** del recibo funciona muy bien.
- **Riesgos:** la letra a mano baja la legibilidad (malo para Don Julio) y da sensación de **informal / poco serio con la plata**. El papel rayado es un cliché de apps de notas. Tinta azul + rojo + verde se acerca a la paleta bancaria. Y el «cuaderno de fiado» también evoca **deuda**, lo contrario de guardar.

### C · «Cartel Chicha» (tipografía + color de calle)
- **Idea:** los afiches chicha de Lima: Bungee en mayúsculas, franjas fucsia, amarillo, turquesa y verde, sombras duras. «¡AGUANTA, CAUSA!». El botón Frenar es negro con letras amarillas.
- **Lo mejor:** es el más reconocible al instante y el más peruano. Se ama o se odia.
- **Riesgos:** **parece casino cripto o fiesta** (fluo, todo grita); la calma ante el peligro se rompe. Las franjas recuerdan banderas (Bolivia) o Lemon (verde fluor). El amarillo choca con Binance y Mercado Pago. Además, gritar en mayúsculas va contra «calma ante el peligro» y el fluo pone en riesgo el AA.

### Elección: A, con dos préstamos
**A «La Tapa»** con el **sello de comprobante** de B (en tinta café, en el recibo) y la **frase de calle** de C, que se usa solo en stickers y redes («¡Aguanta un toque!»), nunca dentro del flujo de dinero. Ver `03-recomendacion.md`.

---

## 2. Sistema de activos distintivos (territorio elegido)
Pocos y fuertes. Ordenados por poder de reconocimiento sin nombre.

### 2.1 Forma firma: **el arco-tapa** ★
- **Qué:** un rectángulo con la parte de arriba en arco rebajado (elíptico) y las esquinas de abajo poco redondeadas.
  CSS: `border-radius: 50% 50% 22px 22px / 72px 72px 22px 22px` (tarjeta) o `50% 50% 0 0 / 38% 38% 0 0` (ventana grande).
- **Dónde va:** el saldo (la «tapa» del Inicio), la cuenta regresiva de la espera, el botón «mantener 3 s», el recibo, el ícono, el avatar y el sticker. **Nunca** en filas de lista, chips ni botones normales (ahí van píldoras), para que el arco siga significando «esto es tu baúl o tu espera».
- **Por qué es propio:** Yape (morado y bloques), Plin (turquesa), Nubank (morado y círculos), Mercado Pago (azul/amarillo, tarjetas rectas), Binance (negro/amarillo, rectángulos), Lemon (verde fluor), Bitso y Ripio (degradados morado/azul): ninguno usa arcos como forma principal en las capturas del 28 nov 2026. Además, la forma *es* el producto: un baúl.
- **El símbolo:** el arco café, con una **correa** lúcuma horizontal y un **pestillo** con ojo de cerradura. Se lee como baúl a 16 px.

### 2.2 Color: **lúcuma + café**, y grana solo para frenar ★
| Token | Hex | Uso | Contraste (AA) |
|---|---|---|---|
| `crema` | `#FBF4EA` | fondo de toda la app y la landing | — |
| `crema-2` | `#F5E9D8` | superficies hundidas | café 13.75:1 |
| **`lucuma`** | **`#F2A65A`** | **color dominante**: arcos, tapa del saldo, relleno de la espera, ícono | café sobre lúcuma **8.14:1** ✓ · lúcuma sobre crema 1.85:1 → **nunca para texto ni bordes funcionales** |
| `lucuma-suave` | `#F7D9B4` | estado «en espera» (chip), pista del arco | café 12.19:1 ✓ |
| `lucuma-tostada` | `#9A4F12` | acento de texto (palabra en cursiva del titular) | sobre crema 5.49:1 ✓ · sobre lúcuma-suave 4.44:1 (solo ≥ 24 px) |
| **`cafe`** | **`#2A1C14`** | tinta: texto, bordes, botón primario | sobre crema 15.09:1 ✓ · crema sobre café 15.09:1 ✓ |
| `cafe-2` | `#6B5547` | texto secundario | sobre crema 6.38:1 ✓ · sobre blanco 6.96:1 ✓ |
| **`grana`** | **`#B3261E`** | **solo** la acción Frenar (botón y enlace) | blanco sobre grana 6.54:1 ✓ · grana sobre crema 5.99:1 ✓ |
| `hoja` / `hoja-suave` | `#2F6B3B` / `#DCEBDD` | estado «salió / disponible / a salvo» | 5.16:1 ✓ · hoja sobre crema 5.85:1 ✓ |
| `piedra` / `piedra-suave` | `#5E5A57` / `#ECE9E6` | estado «frenado» (neutro, no rojo) | 5.65:1 ✓ |
| `tiza` / `tiza-suave` | `#1E5A8A` / `#E3EEF6` | **solo** la cinta de Modo práctica y Vista previa (rayada) | 6.18:1 ✓ |

Estados del dinero: **en espera** = lúcuma (el color de marca *es* la espera: la espera es la protección) · **salió/disponible** = hoja · **frenado** = piedra · **a salvo** = hoja + sello. El grana nunca es un estado.
Contrastes calculados con la fórmula WCAG 2.x de luminancia relativa.

### 2.3 Tipografía
- **Fraunces** (Google Fonts, variable) con `SOFT 100`, para titulares y **montos**. Es una serif con remates suaves, como de letrero pintado: cálida, humana y con un punto de humor (con `WONK 1` en titulares de landing). De las 9 marcas de pago y cripto capturadas para la prueba, ninguna usa serif en su primer pantallazo, y aquí el número grande y serif se vuelve un activo.
- **Atkinson Hyperlegible** (Google Fonts), para la interfaz y el texto. La diseñó el Braille Institute para baja visión. Es la decisión empática para Don Julio, y su 0 con barra y su forma de la I/l evitan confusiones en montos y códigos de recibo.
- **Wordmark:** «awanta» en minúscula, Fraunces 800, SOFT 100 y tracking −2 %, junto al símbolo de la tapa. En minúscula porque es un verbo dicho en la calle, no una institución. La doble «a» redonda de Fraunces hace eco del arco.

### 2.4 Ilustración e iconografía
Trazo de 2–2.2 px, terminaciones redondas, sin relleno salvo el estado activo (relleno lúcuma). Geometría sacada del arco.
- **Baúl:** el símbolo (arco + correa + pestillo). En el Inicio, el ícono de la barra es un arco vacío; cuando está activo, se rellena de lúcuma.
- **Espera:** el **arco que se llena** de izquierda a derecha, con un punto café que marca «ahora». Nunca un reloj de arena (cliché) ni un círculo (como todos).
- **Freno:** la **palma abierta**, el gesto de «¡espérate!» que se hace en la calle. Solo aparece en el botón grana. No es un octágono de PARE (sería frío y vial).
- **Cuenta de rescate:** el arco con una flecha que entra. **Persona de confianza:** dos arcos pequeños lado a lado.
- **Sello:** rectángulo con borde café de 3 px, girado −12°, en mayúsculas Fraunces: FRENADO, SALIÓ, A SALVO.

### 2.5 Composición firma
1. **Tapa arriba, cinta abajo.** Cada pantalla de dinero empieza con un arco lúcuma (lo que está protegido) y justo debajo va la **cinta punteada** (borde café de 2 px con guiones) con el peor caso: «Si alguien entra a tu cuenta, arriesga como máx. 30 USDC hoy». La línea punteada es la «costura» del baúl y es el lugar fijo del peor caso.
2. **Regla del 25 % lúcuma:** en cada pantalla, sobre el pliegue, al menos una cuarta parte del área es lúcuma. (Es lo que hizo que la prueba sin nombre funcionara.)
3. Fondo crema, nunca blanco puro. El blanco solo se usa para tarjetas de lista y el cuerpo del recibo.

### 2.6 Movimiento firma: **«la tapa respira»**
- **Cierre de tapa:** cuando entra plata al baúl, el arco baja 6 px y rebota una vez (`cubic-bezier(.34,1.56,.64,1)`, 420 ms).
- **Arco de espera:** se llena de forma continua y muy lenta. En Modo práctica avanza de verdad (60 s).
- **Mantener para poner todo a salvo:** la lúcuma sube como líquido dentro del arco en 3 s. Al soltar, baja en 300 ms.
- Todo se apaga con `prefers-reduced-motion`.

### 2.7 Gesto firma: **«Aguanta» (mantener presionado que se llena)**
La única interacción que solo hace Awanta: para **Poner todo a salvo** (y para confirmar retiros grandes) **mantienes el dedo sobre la tapa y la tapa se llena de lúcuma** mientras el texto cambia: *«aguanta…» → «aguanta…» → «¡listo!»*. Va con una **háptica en ritmo «a-guan-ta»**: `navigator.vibrate([18,70,18,70,60])` (corto, corto, largo), donde exista. Es el nombre de la marca convertido en gesto: no se toca, **se aguanta**.
- **Sonido (opcional, apagado por defecto):** dos golpecitos de madera y un «clac» de pestillo al terminar.

### 2.8 Voz: tres ejemplos de microcopy
1. **Retiro grande pedido:** «Aguanta un toque: esto es más de lo que sale al instante. Tu retiro espera 24 h para cuidarte y sale mañana a las 6:00 p. m.»
2. **Alerta:** «Alguien pidió sacar 1,500 de tu baúl. ¿Fuiste tú? Si no, frénalo aquí.» → botón **No fui yo, frenar**
3. **Después de frenar:** «Listo, frenado. Tus 1,500 dólares digitales siguen en tu baúl. Nada salió.»

Reglas: tuteo, frases de 12 palabras o menos, un verbo al inicio, «plata» en lugar de «dinero» en la voz y «dólares digitales (USDC)» la primera vez. «Aguanta» como interjección de marca, sí. «En awanta» como estado, no (lo dejamos como «en espera» hasta probarlo con usuarios, como pide el PRD).
