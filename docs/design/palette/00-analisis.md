# 00 · Paleta fuerte: análisis y tres direcciones

> Feedback del equipo (literal): «Tezeo tenía varios colores porque era la cultura de LatAm y varios hilos de distintos colores; entonces siento que no hay una paleta fuerte todavía en Awanta... esto lo tienen Yape, Wallbit, Binance, etc.»
> Fase de exploración. No toca `app/`. Maquetas: `palette-a.html`, `palette-b.html`, `palette-c.html`. Capturas: `screenshots/`. Generador y calculadora de contraste: `src/` (`node src/gen.cjs && node src/shot.cjs`).

## 0. Diagnóstico de la paleta actual

Hoy Awanta tiene **seis colores con significado y ninguno con dueño**: gris panza de burro (fondo), negro tinta (botones), verde calma, ámbar de espera, ladrillo para frenar y azul pizarra de práctica. Cada uno está bien justificado, pero todos están apagados y ninguno ocupa más del 10 % de la pantalla. El color que más se ve es el **gris** y el botón principal es **negro**. Resultado (ver `screenshots/prueba-2-metros.png`, miniatura «Awanta hoy»): a 2 metros Awanta es una pantalla clara con manchitas; no se distingue de una app genérica. El diseñador anterior lo llamó «sobrio y algo frío», y tenía razón: la semántica está bien resuelta y la marca no tiene color.

La buena noticia: **el significado ya existe**. La palabra «Awantaaa» ya se estira en ámbar y la wincha ya mide horas en ámbar. Lo que falta es atreverse a que un color sea *la casa*.

## 1. Referencias (capturadas el 28 nov 2026 con Playwright, 1440 × 900)

Capturas en `screenshots/refs/`. Los hex marcados **(medido)** salen de `getComputedStyle` en la página en vivo; los marcados **[por verificar]** los saqué de memoria o la página no cargó. No son valores oficiales de manual de marca.

| Marca | ¿Cargó? | Dominante | Par de contraste | Lo que la hace fuerte |
|---|---|---|---|---|
| **Yape** (PE) | Sí | Morado `#742384` (medido), degradado a violeta brillante en el hero | Turquesa `#10CBB4` (medido) en botones y el «S/» del logo | El morado **inunda** todo el primer pantallazo (fondo, no acento). El turquesa es el único color de acción. Un dominante + un par, nada más. |
| **Plin** (PE) | Sí | Azul noche casi negro `#00010B` (medido) | Degradado turquesa → azul (`#007BFF` y `#3E75FF` medidos) en el logo burbuja; fucsia puntual | Fuerte en el **logo** (burbuja degradada), no en la pantalla. Su territorio es «turquesa-azul brillante sobre oscuro». |
| **Binance** | Sí (con aviso de región) | Negro grafito `#181A20` (medido) | Amarillo `#F0B90B` (medido) en cifras, botones y logo | Contraste extremo amarillo/negro, **siempre en modo oscuro**. El amarillo es acción y marca a la vez. Se lee «trading», «número grande», «casino de cripto» para quien no es técnico. |
| **Wallbit** | Sí | **No usa color de marca**: negro `#0A0B10`, blanco y foto (medido) | Un azul tenue en el isotipo; verde solo para «+$2,400» | Hallazgo: Wallbit es fuerte por **tono** (serif editorial, foto real, oscuro premium), no por color. Copiarlo no resuelve el pedido del equipo. |
| **Nubank** (BR) | Sí | Morado `#8D0DE3` (medido; históricamente `#820AD1` [por verificar]) | Blanco y foto | Un solo color en el logo cuadrado, el botón y el campo. Mismo territorio que Yape. |
| **Mercado Pago** | **No**: la página devolvió error | Celeste `#00B1EA` [por verificar] con amarillo Mercado Libre `#FFF159` (la cabecera de error mostró `#FFF059`, medido) | Azul marino del logo [por verificar] | Deducido de memoria: celeste + amarillo + apretón de manos; el amarillo es de Mercado Libre, el celeste es de Pago. |
| **Tezeo** | Sí | Carmesí `#B0184A` (medido) + amarillo del sello | Crema `#F7EFE6` (medido), tinta morada `#1C1424` | Muchos hilos de color, pero **la marca es carmesí**; el multicolor es el *contenido* (las cadenas que se tejen), no la paleta del sistema. |
| **Kambista** (PE) | Sí | Azul marino `#192131` (medido) | Turquesa menta en CTA [hex exacto por verificar] | Casa de cambio con el código fintech oscuro + turquesa. |
| **Rextie** (PE) | Sí | Azul eléctrico `#0032FF` y marino `#00003D` (medidos) | Blanco | Azul. |
| **Lemon** (AR) | Sí | Verde lima `#CFFF2E` / `#00DF1A` (medidos) | Negro | Inunda con un verde imposible de confundir. Atrevido, juvenil. |
| **Bitso** (MX) | Sí | Azul lavanda `#5463FF` (medido) | Crema y foto | Azul. |
| **Scotiabank** (PE) | Sí | Rojo `#EC111A` (medido) | Blanco | Rojo bancario. |
| **BCP / Interbank / BBVA** (PE) | BCP: página bloqueada; Interbank: desafío anti-bot; BBVA cargó | BCP azul marino + naranja [por verificar]; Interbank verde + azul (`#2AC50B` y `#0A6BF8` medidos en la página de desafío, por verificar en el sitio real); BBVA marino `#072146` (medido) | | Bancos: azul, rojo, verde-azul. |

### 1.1 El método (lo que comparten las fuertes)

1. **Un dominante que inunda, no que adorna.** Yape no pone «botones morados»: pone *la pantalla* morada. El color de marca ocupa grandes superficies (hero, cabecera del saldo, icono de la app). Si el dominante solo aparece en botones, no hay marca.
2. **Un solo par de contraste, y con trabajo.** Yape: morado + turquesa (el turquesa = «hacer algo»). Binance: negro + amarillo. Lemon: lima + negro. Dos colores, no seis.
3. **Los estados no compiten con la marca.** Verde «recibido», rojo «error» son pequeños y funcionales. El dominante nunca significa «peligro».
4. **Consistencia de icono → botón → pantalla.** El color del icono en el celular es el mismo que el de la cabecera del saldo y el del botón principal. Esa repetición es lo que se reconoce «a 2 metros».
5. **Territorio propio.** Cada una es dueña de una combinación tono + luminosidad + fondo: morado inundado (Yape), turquesa degradado sobre noche (Plin), amarillo sobre negro (Binance), lima sobre blanco (Lemon), rojo (Scotiabank).
6. **El significado viene después, la repetición primero.** Nadie sabe «por qué» Yape es morado; lo reconocen porque lo ven en todas partes igual. Para Awanta el significado sí importa (la persona llega con miedo), pero no sirve de nada si el color no se repite con valentía.

### 1.2 Mapa de territorio en Perú (y vecinos)

| Territorio | Ocupado por | ¿Disponible para Awanta? |
|---|---|---|
| Morado / violeta | Yape, Nubank, acento de Scotiabank | **No.** Es el color de «mandar plata» en Perú. |
| Turquesa / celeste / cian | Plin, acento de Yape, Kambista, Mercado Pago | **No.** |
| Azul (marino, eléctrico, lavanda) | BCP, BBVA, Rextie, Bitso, Plin | **No.** Saturadísimo y suena a banco. Por eso descarto «azul del Pacífico» como dominante. |
| Amarillo limón sobre negro | Binance (y Mercado Libre amarillo limón sobre blanco) | **No** en limón ni en modo oscuro. |
| Rojo | Scotiabank, Banco de la Nación [por verificar], y en Awanta es **Frenar** | **Prohibido** por regla del producto. |
| Verde lima / verde neón | Lemon (AR), Interbank (verde brillante, por verificar) | Riesgo alto. |
| Verde profundo azulado (jade de loma) | Nadie claro en fintech peruana | Disponible, pero «verde = plata» es genérico. |
| **Ámbar anaranjado (ají amarillo) sobre papel claro** | Nadie en modo claro; BCP usa naranja como *acento* [por verificar] | **Disponible.** Y Awanta ya lo usa para la espera. |
| **Fucsia / magenta inundado** | Nadie en fintech peruana (Ualá AR lo usa de acento) | **Disponible**, con riesgo de cercanía a morado Yape y a rojo de Frenar. |

## 2. Restricciones que todas las direcciones respetan

- **Ladrillo = solo Frenar** (botón, sello FRENADO, pin de corte). Nunca decorativo, nunca de marca.
- **Práctica tiene color propio** que no se confunde con estados del dinero: en las tres es un **añil de cuaderno** (el cuaderno de práctica del colegio), probado contra el dominante en daltonismo.
- **Espera = cuidado, no alarma**: siempre con reloj de arena, wincha y una frase en texto; nunca en rojo, nunca parpadeando.
- **AA en todo texto informativo** (≥ 4.5:1; ≥ 3:1 solo en texto ≥ 24 px o bordes de control). Las «a» del estirón y las marcas de la wincha son decorativas (`aria-hidden`) y el dato siempre va en texto.
- Solo modo claro. Bricolage Grotesque (palabra y titulares), Figtree (interfaz), IBM Plex Mono (recibo).
- Contrastes calculados con la fórmula WCAG 2.x; separación en daltonismo con matrices de Machado (2009, severidad 1.0) y ΔE CIE76 (`src/cr.cjs`). ΔE < 20 = pueden confundirse; se exige icono + palabra.

---

## 3. Dirección A · «La hora ámbar»

![A 1440](screenshots/palette-a-1440-top.png)

**Concepto.** Awanta es la pausa, y la pausa tiene color: el ámbar de la arena que cae en el reloj, del ají amarillo y de la luz de la tarde en Lima. La espera deja de ser un estado escondido en una esquina y se vuelve la casa. Ámbar y tinta, y nada más grande que eso.

| Rol | Nombre | Hex | Por qué |
|---|---|---|---|
| **Dominante** | Ámbar ají | `#F7961C` | El color de la espera hecho marca. Más anaranjado que el amarillo de Binance (ΔE 24 vs `#F0B90B`, 34 vs `#FCD535`) y siempre sobre papel claro, nunca sobre negro. |
| **Secundario (par)** | Tinta tostada | `#1C1309` | Negro cálido de imprenta. Es el par de contraste: texto y botones de la landing, acciones, la cinta de la wincha. |
| Fondo | Papel arroz | `#FFF8EE` | Papel, no pantalla de banco. |
| Ámbar claro | Ámbar miel | `#FFD08A` | Texto ámbar sobre tinta (botón de la landing, chip activo). |
| Espera (texto / fondo / marca) | Ámbar texto / Espera fondo | `#7A4300` / `#FFEBC9` / `#F7961C` | La espera usa la familia del dominante, pero en tinta clara + reloj + wincha: «tu plata está en la pausa de Awanta». |
| Éxito / a salvo | Salvo | `#1D6B4C` sobre `#E0F0E6` | Verde hondo, único color frío junto al añil. |
| Frenar | Ladrillo | `#A8382D` (canto `#6E1F18`) | Ladrillo un poco más rojo que hoy para separarse del ámbar. |
| Práctica | Añil cuaderno | `#3346A0` sobre `#E6E9F8` | Opuesto del ámbar en el círculo: imposible de confundir con dinero. |

**Contraste AA (medido):** tinta / ámbar 8.14 · tinta / papel 17.37 · texto secundario `#5E4B36` / papel 7.85 · texto de apoyo `#5C2E00` / ámbar 5.06 · ámbar miel / tinta 12.77 · espera 6.84 · a salvo 5.45 · blanco / ladrillo 6.42 · sello / recibo 6.32 · práctica 6.88 · borde de control `#9C8A72` / blanco 3.34 (UI). **Ojo:** ámbar / papel = 2.13: un botón ámbar sobre papel **necesita** borde tinta de 2 px (así está en la maqueta). Blanco sobre ámbar = 2.2: **nunca** texto blanco sobre ámbar.

**Hilo, wincha y wordmark.** «Awanta» en tinta sobre ámbar; las «aaaa» van de tinta a ámbar casi blanco: **la palabra se derrite en la arena**. La wincha es tinta sobre ámbar, a todo lo ancho al pie del hero: el hilo de la página es la cinta métrica misma. El panel «Pruébalo» lleva sombra dura tinta (sello de imprenta).

**Territorio.** Nadie en Perú inunda con ámbar en modo claro. Frente a Yape (morado) y Plin (turquesa/noche) es el opuesto del círculo cromático. Frente a Binance: misma familia cálida, pero Binance es amarillo limón sobre negro grafito y Awanta es ámbar anaranjado sobre papel; la miniatura a 2 m (`prueba-2-metros.png`) los separa sin esfuerzo.

**Riesgos.**
- *Marca = espera.* Si todo es ámbar, ¿cuándo algo está «en espera»? Regla: el **fondo inundado** es la casa; el **estado** de espera es siempre tarjeta clara `#FFEBC9` + reloj + wincha + la palabra «espera». Nunca un mensaje de estado sobre el ámbar pleno.
- *Lectura de advertencia.* El naranja también es «precaución» (conos, señales). Mitigación: tinta cálida y papel en vez de negro y blanco, y el ladrillo como único rojo.
- *Binance / casino cripto.* Prohibido: ámbar sobre negro a pantalla completa, cifras ámbar con brillo, degradados dorados. La tinta va en bloques chicos.
- *Daltonismo.* El ámbar sigue siendo ámbar en deuteranopía y protanopía. Éxito y frenar se acercan en protanopía (ΔE 11): siempre icono (check / mano) + palabra.

## 4. Dirección B · «Lomas»

![B 1440](screenshots/palette-b-1440-top.png)

**Concepto.** En invierno el cielo panza de burro de Lima no da sol, pero su garúa hace florecer las lomas: el cerro gris se vuelve verde. Eso es Awanta: lo que aguanta, florece. Neblina gris arriba, verde de loma abajo; la espera, en ámbar.

| Rol | Nombre | Hex | Por qué |
|---|---|---|---|
| **Dominante** | Verde loma | `#00804F` | Verde jade, más azulado y hondo que el verde lima de Interbank/Lemon. Es «a salvo» hecho marca. |
| Dominante hondo | Loma honda | `#006B45` | Botón principal y texto de marca sobre claro. |
| **Secundario (par)** | Neblina (panza de burro) | `#D7D9D4` | El gris que ya era de Awanta, ahora como cielo sobre el verde. |
| Texto | Tinta | `#0E1A14` | |
| Espera | Ámbar | `#7A4D06` / `#FBEBCB` / marca `#F2C46B` | Igual que hoy, con su propio lugar: las «a» son ámbar. |
| Éxito | = Loma honda | `#006B45` / `#DCF3E4` | La marca *es* «a salvo». |
| Frenar | Ladrillo | `#A3443A` | Igual que hoy. |
| Práctica | Añil cuaderno | `#3346A0` / `#E6E9F8` | |

**Contraste AA:** blanco / verde loma 5.00 · blanco / loma honda 6.59 · blanco / tarjeta `#00573A` 8.66 · tinta / neblina 12.55 · loma honda / neblina 4.63 · espera 6.17 · a salvo 5.64 · frenar 6.10 · práctica 6.88 · tinta / ámbar (acento «toque.») 10.95. El verde claro `#D2F0DE` sobre el verde da 4.11: **solo en titulares** (≥ 24 px); todo texto chico sobre verde va en blanco.

**Hilo, wincha y wordmark.** «Awanta» blanco sobre verde, las «aaaa» en ámbar que se van diluyendo en el verde (las horas se las toma la loma). La neblina entra por arriba como una curva de cerro invertida. La wincha es ámbar.

**Territorio.** Verde profundo sin dueño claro en Perú, pero es el color más genérico de las finanzas en el mundo («verde = plata»). Interbank (verde brillante) es el vecino más cercano [por verificar en su app].

**Riesgos.**
- *Genérico.* Es la que más se parece a «cualquier fintech».
- *Marca = éxito.* Si todo es verde, el «a salvo» pierde fuerza como confirmación.
- *Daltonismo.* En deuteranopía el verde loma y el ladrillo se acercan (ΔE 14) y en protanopía también (15): el botón Frenar debe llevar siempre la mano y el canto físico, y nunca ir sobre el verde.
- *La historia de las lomas* es hermosa, pero hay que contarla: no se lee sola a primera vista.

## 5. Dirección C · «Chicha»

![C 1440](screenshots/palette-c-1440-top.png)

**Concepto.** El color de Lima no está en los bancos: está en los carteles chicha de la calle, los que anuncian la fiesta del sábado en fucsia y negro, los que hacen los mismos vecinos que van a usar Awanta. Awanta habla como la calle y se viste como la calle: fucsia que se ve desde la combi, negro de imprenta y el amarillo solo para la espera.

| Rol | Nombre | Hex | Por qué |
|---|---|---|---|
| **Dominante** | Fucsia chicha | `#DE007A` | Libre en fintech peruana. Gráfica urbana y migrante de Lima, no folclor andino de postal. |
| Botón | Fucsia botón | `#D6006F` | |
| Texto de marca | Fucsia texto | `#B80064` | Sobre papel 6.11. |
| **Secundario (par)** | Negro imprenta | `#16101A` | Sombras duras, bloques, botón de la landing. |
| Espera | Amarillo chicha (marca) / texto | `#FFD60A` / `#6E4A00` sobre `#FFF2C2` | El amarillo de los carteles, pero **solo** para la espera (y el acento «toque.»). |
| Éxito | Salvo | `#0F7044` / `#DDF1E5` | |
| Frenar | Ladrillo | `#A3443A` | Se mantiene más pardo para separarse del fucsia. |
| Práctica | Añil | `#3D3FA6` / `#E9E8F8` | El pizarra de hoy se confundía con el fucsia en protanopía (ΔE 9); este añil separa (ΔE 34). |

**Contraste AA:** blanco / fucsia 4.79 · blanco / fucsia botón 5.14 · fucsia texto / papel 6.11 · negro / amarillo 13.24 · espera 7.09 · a salvo 5.20 · frenar 6.10 · práctica 7.06. Amarillo / fucsia 3.39 y negro / fucsia 3.91: **solo** decorativo o titulares grandes.

**Hilo, wincha y wordmark.** «Awanta» blanco con sombra negra desplazada (la letra de cartel), las «aaaa» amarillas que se van volviendo rosadas. Tres franjas arriba (negro, amarillo, rosa) como el borde de los carteles. Es la única dirección **multicolor** en el sentido de Tezeo: varios hilos, cada uno con un trabajo.

**Territorio.** Nadie en fintech peruana. A 2 m es la más reconocible de las tres.

**Riesgos.**
- *Fiesta vs. confianza.* El chicha anuncia la fiesta del sábado. Para Don Julio, que tiene miedo de que alguien mueva su plata, ¿transmite cuidado? Para Camila (diseñadora, 27) sí, y mucho.
- *Cercanía con Yape.* Fucsia y morado son vecinos; en una miniatura rápida pueden leerse como «la familia de Yape».
- *Cercanía con Frenar.* Fucsia y ladrillo están a 48 ΔE con visión normal y a 26 en deuteranopía: el fucsia **nunca** puede estar junto al botón Frenar sin un neutro en medio (en la maqueta, la pantalla de espera no tiene fucsia).
- *Casino.* Fucsia + negro + amarillo de noche se lee discoteca o tragamonedas. Solo funciona en claro, con papel y mucho aire.
- *Apropiación.* La gráfica chicha tiene autores (Elliot Túpac y otros). Si se elige, se hace con un artista chicha, no imitándolos.

## 6. Prueba «a 2 metros»

`screenshots/prueba-2-metros.png`: miniatura de unos 70 px de ancho con desenfoque de 2 px, al lado de Yape, Plin, Binance, Nubank, Kambista, Lemon y Awanta hoy. Las tres direcciones se reconocen por el color solo; «Awanta hoy» es una pantalla clara sin firma. Orden de reconocimiento: **C > A > B**. Orden de distancia a la competencia: **A ≈ C > B**.

## 7. Capturas

| Archivo | Qué |
|---|---|
| `screenshots/palette-{a,b,c}-1440.png` | Página completa a 1440 px (hero, tres pantallas, paleta) |
| `screenshots/palette-{a,b,c}-1440-top.png` | Primer pantallazo a 1440 |
| `screenshots/palette-{a,b,c}-390.png` / `-390-top.png` | Página completa y primer pantallazo a 390 px (sin scroll horizontal, verificado: `scrollWidth` = 390) |
| `screenshots/tel-home-{a,b,c}.png` | Pantalla de Inicio sola |
| `screenshots/prueba-2-metros.png` | Prueba de reconocimiento |
| `screenshots/refs/*.png` | Referencias capturadas |

Iteración: la primera versión de B dejaba el verde en una franja de cerros al pie y el gris dominaba (era casi la paleta actual); el titular se perdía encima de la loma. Se rehízo con el verde inundando el hero y la neblina entrando por arriba. En las tres, el sello FRENADO tapaba datos del recibo (se movió a un espacio propio) y la cola de «a» era una mancha (se abrió el espaciado para que se lean como letras).
