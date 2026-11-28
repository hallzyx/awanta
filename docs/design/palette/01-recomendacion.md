# 01 · Recomendación: «La hora ámbar» (A), con la imprenta de «Chicha» (C)

> Lee primero `00-analisis.md`. Maqueta de referencia: `palette-a.html`. Capturas: `screenshots/palette-a-1440.png`, `screenshots/palette-a-390.png`.

## 1. La decisión

**Awanta es ámbar.** Un ámbar anaranjado de ají amarillo (`#F7961C`) que inunda la landing y la cabecera del saldo, con **tinta tostada** (`#1C1309`) como único par de contraste. De la dirección C me quedo con el *oficio*, no con el color: sombra dura de imprenta, bloques de tinta y el acento en caja. Lo que **no** hago es una síntesis de colores: dos dominantes (ámbar + fucsia) es la manera más rápida de volver a no tener ninguno.

### Por qué es la más fuerte

1. **Es el único color que ya es nuestro.** Las «aaaa» del estirón, la wincha y el reloj de arena ya son ámbar. Hoy el ámbar es el 5 % de la pantalla; la propuesta es que sea el 60 % de la marca. El equipo no cambia de identidad: la reconoce.
2. **El color dice la idea del producto.** Yape es morado porque sí. Awanta es ámbar porque **Awanta es la pausa**: el color de la arena que cae en el reloj. Cuando alguien vea ese naranja en una notificación, la asociación correcta es «mi plata está aguantando», que es justo lo que queremos enseñar.
3. **Territorio libre.** Morado (Yape, Nubank), turquesa (Plin, Kambista), azul (BCP, BBVA, Rextie, Bitso), rojo (Scotiabank, y en Awanta es Frenar) y amarillo limón sobre negro (Binance) están tomados. Nadie en Perú inunda con ámbar en modo claro. En la prueba de 2 m (`screenshots/prueba-2-metros.png`), A se separa de todas.
4. **Aguanta el daltonismo.** El ámbar es casi igual en deuteranopía y protanopía (los dos tipos más comunes), y el añil de práctica está al otro lado del círculo cromático (ΔE > 120 en todos los casos).
5. **Migración barata.** Se reemplazan alias, no componentes; la semántica (calma, espera, frenar, práctica) no cambia de significado.

### Por qué es la más empática

- **Camila (27, diseñadora freelance, miedo a firmar un enlace malo):** abre Awanta y lo primero que ve es un color cálido con su saldo en tinta grande, no la pantalla negra de un exchange. El ámbar le dice «estás en la pausa»: la parte del dinero que no se mueve sola. Para ella, que vive en Phantom (morado) y Binance (negro y amarillo), el cambio de temperatura es el mensaje: aquí se guarda, no se apuesta.
- **Don Julio (52, ferretería, miedo a que alguien use su celular):** el ámbar es el de la luz de la tarde y la del semáforo en amarillo: «espera un toque», no «peligro». El rojo (ladrillo) aparece una sola vez en toda la app, en el botón que él necesita encontrar sin pensar: **No fui yo, frenar**. Como ningún otro elemento es rojo, el ojo va directo ahí. Texto tinta sobre ámbar a 8.14:1 se lee sin lentes.
- **Lo que evito:** C (Chicha) es la más reconocible, pero el cartel chicha anuncia la fiesta del sábado; para alguien que llega con miedo después de que le vaciaron la wallet a una conocida, fucsia y negro suben el volumen justo cuando necesita que lo bajen. B (Lomas) tiene la historia más bonita y el color más genérico del mundo de las finanzas.

### Qué transmite en los primeros 3 segundos

| Segundo | Qué ve | Qué entiende |
|---|---|---|
| 1 | Un bloque ámbar con «Awanta» en tinta y una cola de «a» que se derrite | Es cálido, no es un banco ni un exchange. Algo que dura. |
| 2 | «Aguanta. Espérate un **toque.**» (el «toque.» en caja tinta, como sello) | Esto me hace esperar, y es a propósito. |
| 3 | El panel blanco con sombra dura: «1,500 USDC espera 24 h» y la wincha | La espera es medible y la controlo yo. |

## 2. Tokens finales

### 2.1 CSS (reemplaza el bloque de color de `app/src/styles/tokens.css`)

```css
:root {
  /* ===== Awanta · Paleta «La hora ámbar» (docs/design/palette/01-recomendacion.md) ===== */
  /* Marca: ámbar + tinta. Proporción 60/30/10 (ver §4). Solo modo claro. */

  /* --- Ámbar (marca) --- */
  --ambar-500: #F7961C; /* DOMINANTE. Fondos de marca, cabecera del saldo, botón principal. Tinta encima 8.14:1. NUNCA texto blanco encima (2.2:1). Sobre papel necesita borde tinta (2.13:1). */
  --ambar-600: #E5850A; /* hover/pressed del botón ámbar. Tinta encima 6.71:1 */
  --ambar-300: #FFD08A; /* ámbar miel: texto/icono ámbar sobre tinta (12.77:1) */
  --ambar-100: #FFEBC9; /* fondo de tarjeta de espera. ámbar-800 encima 6.84:1 */
  --ambar-50:  #FFE7C2; /* final de la cola de «a» (decorativo) */
  --ambar-800: #7A4300; /* texto ámbar: 7.98 blanco, 7.57 papel, 6.84 ámbar-100 */
  --ambar-900: #5C2E00; /* texto de apoyo SOBRE ámbar-500: 5.06:1 */

  /* --- Tinta (par de contraste) --- */
  --tinta-900: #1C1309; /* texto principal y bloques: 17.37 papel, 8.14 sobre ámbar */
  --tinta-800: #2A1E12; /* tarjetas sobre bloque tinta: papel encima 15.40 */
  --tinta-700: #5E4B36; /* texto secundario: 7.85 papel, 8.28 blanco, 6.98 papel-2 */
  --tinta-500: #75614A; /* texto de apoyo: 5.59 papel, 4.96 papel-2 */

  /* --- Papel (fondos) --- */
  --papel:    #FFF8EE; /* fondo de app */
  --papel-2:  #F6EADA; /* superficie hundida, filas, sección alterna */
  --blanco:   #FFFFFF; /* tarjetas */
  --borde:    #EEDFCA; /* borde decorativo (no transmite estado) */
  --borde-fuerte: #9C8A72; /* borde de campos y botones secundarios: 3.34 blanco, 3.16 papel (UI ≥ 3:1) */

  /* --- Estados (uno por significado) --- */
  --salvo-700: #1D6B4C; /* a salvo / sale / tope: 6.44 blanco, 6.11 papel, 5.45 sobre salvo-100 */
  --salvo-800: #174F38; /* pressed: 9.49 blanco */
  --salvo-100: #E0F0E6;
  --espera-txt: var(--ambar-800); /* la espera usa la familia de la marca, siempre en tarjeta clara + reloj + wincha */
  --espera-bg:  var(--ambar-100);
  --espera-marca: var(--ambar-500); /* marcas de la wincha e icono (decorativo) */
  --frenar-600: #A8382D; /* SOLO frenar: blanco 6.42, sello sobre recibo 6.32 */
  --frenar-700: #8C2C23; /* pressed y texto sobre frenar-50: 8.40 blanco, 7.01 frenar-50 */
  --frenar-900: #6E1F18; /* canto del botón físico (decorativo) */
  --frenar-50:  #FBE6E2;
  --practica-700: #3346A0; /* SOLO Modo práctica: 6.88 sobre practica-100, 7.89 papel */
  --practica-100: #E6E9F8;

  /* --- Recibo --- */
  --recibo-bg:   #FFFDF7;
  --recibo-raya: #C9B79E; /* decorativa */
  --recibo-gris: #5E4B36; /* 8.14 sobre recibo-bg */
  --sello:       var(--frenar-600);

  /* --- Sombras de imprenta (lo que se hereda de «Chicha») --- */
  --sombra-imprenta: 10px 10px 0 var(--tinta-900);
  --canto-boton:     0 4px 0 var(--tinta-900);

  /* --- Alias semánticos (los componentes usan SOLO estos) --- */
  --bg:             var(--papel);
  --bg-marca:       var(--ambar-500);
  --surface:        var(--blanco);
  --surface-sunken: var(--papel-2);
  --text:           var(--tinta-900);
  --text-2:         var(--tinta-700);
  --text-3:         var(--tinta-500);
  --text-on-marca:  var(--tinta-900);
  --text-on-marca-2: var(--ambar-900);
  --border:         var(--borde);
  --border-strong:  var(--borde-fuerte);
  --primary:        var(--ambar-500);
  --primary-hover:  var(--ambar-600);
  --on-primary:     var(--tinta-900);
  --primary-edge:   var(--tinta-900); /* borde 2px obligatorio sobre papel */
  --ink-button:     var(--tinta-900); /* botón alterno (sobre fondo ámbar) */
  --on-ink-button:  var(--ambar-300);
  --safe-bg:        var(--salvo-100);
  --safe-text:      var(--salvo-700);
  --wait-bg:        var(--espera-bg);
  --wait-text:      var(--espera-txt);
  --wait-accent:    var(--espera-marca);
  --stop:           var(--frenar-600);
  --stop-hover:     var(--frenar-700);
  --stop-edge:      var(--frenar-900);
  --stop-bg:        var(--frenar-50);
  --stop-text:      var(--frenar-700);
  --practice-bg:    var(--practica-100);
  --practice-text:  var(--practica-700);
  --focus:          var(--tinta-900); /* anillo 3px tinta + 2px de separación papel: visible sobre ámbar y papel */

  /* Palabra «Awantaaa» */
  --aaa-ini-marca: var(--tinta-900); --aaa-fin-marca: var(--ambar-50);  /* sobre ámbar */
  --aaa-ini-papel: var(--ambar-800); --aaa-fin-papel: var(--ambar-500); /* sobre papel (app P4) */
}
```

### 2.2 Tailwind (`app/tailwind.config.ts`, v3, `theme.extend.colors`)

```ts
colors: {
  ambar: { 50: "#FFE7C2", 100: "#FFEBC9", 300: "#FFD08A", 500: "#F7961C", 600: "#E5850A", 800: "#7A4300", 900: "#5C2E00" },
  tinta: { 500: "#75614A", 700: "#5E4B36", 800: "#2A1E12", 900: "#1C1309" },
  papel: { DEFAULT: "#FFF8EE", 2: "#F6EADA" },
  borde: { DEFAULT: "#EEDFCA", fuerte: "#9C8A72" },
  salvo: { 100: "#E0F0E6", 700: "#1D6B4C", 800: "#174F38" },
  frenar: { 50: "#FBE6E2", 600: "#A8382D", 700: "#8C2C23", 900: "#6E1F18" },
  practica: { 100: "#E6E9F8", 700: "#3346A0" },
  recibo: { bg: "#FFFDF7", raya: "#C9B79E", gris: "#5E4B36" },
  // alias semánticos (preferir estos en componentes)
  bg: "var(--bg)",
  marca: "var(--bg-marca)",
  surface: "var(--surface)",
  primary: { DEFAULT: "var(--primary)", hover: "var(--primary-hover)", on: "var(--on-primary)" },
  wait: { bg: "var(--wait-bg)", text: "var(--wait-text)", accent: "var(--wait-accent)" },
  safe: { bg: "var(--safe-bg)", text: "var(--safe-text)" },
  stop: { DEFAULT: "var(--stop)", hover: "var(--stop-hover)", bg: "var(--stop-bg)", text: "var(--stop-text)" },
  practice: { bg: "var(--practice-bg)", text: "var(--practice-text)" },
},
boxShadow: { imprenta: "var(--sombra-imprenta)", canto: "var(--canto-boton)" /* + las actuales */ },
```

### 2.3 Tabla de tokens (nombre · hex · uso · contraste)

| Token | Hex | Uso | Contraste que lo justifica |
|---|---|---|---|
| `ambar-500` | `#F7961C` | Dominante: hero, cabecera del saldo, botón principal, icono de app | Tinta encima 8.14:1 |
| `ambar-600` | `#E5850A` | Hover/pressed del botón ámbar | Tinta 6.71:1 |
| `ambar-300` | `#FFD08A` | Texto ámbar sobre tinta | 12.77:1 |
| `ambar-100` | `#FFEBC9` | Fondo de espera | ámbar-800 encima 6.84:1 |
| `ambar-800` | `#7A4300` | Texto de espera | 7.98 blanco / 7.57 papel |
| `ambar-900` | `#5C2E00` | Texto de apoyo sobre ámbar | 5.06:1 |
| `tinta-900` | `#1C1309` | Texto, bloques, botón de landing, foco | 17.37 papel |
| `tinta-700` | `#5E4B36` | Texto secundario | 7.85 papel |
| `tinta-500` | `#75614A` | Texto de apoyo | 5.59 papel |
| `papel` | `#FFF8EE` | Fondo de app | — |
| `papel-2` | `#F6EADA` | Superficie hundida | tinta-700 6.98 |
| `borde-fuerte` | `#9C8A72` | Borde de campos | 3.34 blanco (UI) |
| `salvo-700` | `#1D6B4C` | A salvo / sale / tope | 5.45 sobre salvo-100 |
| `frenar-600` | `#A8382D` | SOLO frenar y sello | Blanco 6.42 |
| `frenar-700` | `#8C2C23` | Pressed / texto de frenar | 8.40 blanco |
| `practica-700` | `#3346A0` | SOLO Modo práctica | 6.88 sobre practica-100 |

## 3. Migración (qué reemplaza a qué)

| Hoy | Pasa a | Nota |
|---|---|---|
| `--cielo` `#DCDDD9` (fondo landing y P1) | `--bg-marca` → `ambar-500` | El gris panza de burro deja de ser fondo de marca. |
| `--cielo-2` `#CDCFCA` (bordes, «a» apagadas) | `--borde` `#EEDFCA` / «a» gastadas: `borde-fuerte` al 50 % | |
| `--papel` `#F6F5F1` | `papel` `#FFF8EE` | Papel más cálido. |
| `--arena-50` / `-100` / `-200` / `-400`, `--arena-25` | `papel` / `papel-2` / `borde` / `borde-fuerte` / `papel` | |
| `--tinta-900` `#111413` | `tinta-900` `#1C1309` | Negro cálido. |
| `--tinta-700` / `-600` / `-500` | `tinta-700` / `ambar-900` (sobre ámbar) / `tinta-500` | `tinta-600` existía para texto sobre cielo; ahora su rol es texto sobre ámbar. |
| `--calma-700` (primary) | **Se separa en dos:** `--primary` → `ambar-500` con texto tinta; «a salvo» → `salvo-700` | Calma deja de ser la marca y queda solo como estado. |
| `--calma-800` / `-100` / `-50` | `salvo-800` / `salvo-100` / `salvo-100` | |
| `--espera-100` / `-300` / `-400` / `-700` / `--espera-txt` | `ambar-100` / `ambar-300` / `ambar-500` / `ambar-800` / `ambar-800` | La espera ahora es la familia de la marca. |
| `--espera-a-ini` / `--espera-a-fin` | `--aaa-ini-marca/-papel` / `--aaa-fin-marca/-papel` | Sobre ámbar la cola va de tinta a ámbar-50; sobre papel, de ámbar-800 a ámbar-500. |
| `--frenar-600` / `-700` / `-50` / `-100` | `frenar-600` `#A8382D` / `frenar-700` `#8C2C23` / `frenar-50` / `frenar-50` | Un poco más rojo para separarse del ámbar. Agregar `frenar-900` para el canto. |
| `--practica-700` `#2F4C7A` / `-100` | `practica-700` `#3346A0` / `practica-100` `#E6E9F8` | Añil más vivo, opuesto al ámbar. |
| `--noche` / `-2` / `-borde` / `-txt-2` | `tinta-900` / `tinta-800` / `#3A2B1C` / `papel-2` (13.69 sobre tinta-800) | El bloque oscuro «Lo que no hace» pasa a tinta cálida. |
| `--wincha-tick` / `--wincha-vacia` | Sobre ámbar: `tinta-900`; sobre papel: `ambar-500` / `borde` | |
| `--recibo-raya` / `--recibo-gris` | `#C9B79E` / `#5E4B36` | |
| `--focus` (calma) | `tinta-900` | |
| `--shadow-soft` / `--shadow-lift` | Se mantienen para tarjetas de app; `--sombra-imprenta` solo para el panel «Pruébalo», el recibo destacado y una tarjeta por pantalla como máximo | |

**Orden sugerido:** (1) cambiar valores en `tokens.css` y `tailwind.config.ts` sin renombrar; (2) cambiar `--primary` a ámbar y revisar cada botón primario sobre papel (borde tinta obligatorio); (3) hero y P1 a `--bg-marca`; (4) cabecera del saldo en P3 a `--bg-marca`; (5) icono de app y favicon: baúl tinta sobre ámbar; (6) correr las capturas y una revisión de contraste automática (axe) sobre todas las pantallas.

## 4. Reglas de uso

**Proporción 60 / 30 / 10 (por pantalla de marca: landing, P1, P3):**
- **60 % ámbar + papel**: el ámbar inunda el primer bloque (hero, cabecera del saldo); el papel sostiene el resto.
- **30 % tinta**: texto, botones de la landing, acciones redondas, bloques de dato.
- **10 % estados**: salvo, espera, frenar, práctica. Cada uno con icono y palabra.

En pantallas de tarea (P2, P4, P5, P6) se invierte: **papel 80 %**, ámbar solo en la barra superior y el botón principal. Una persona que está frenando no necesita marca: necesita el botón.

**Dónde NUNCA va el ámbar dominante**
1. Detrás o al lado del botón **Frenar** (P4, P5): ahí solo papel, para que el ladrillo sea lo único que grita.
2. Como fondo de un **mensaje de estado** (error, alerta, «retiro en espera»): el estado va en tarjeta clara + icono + palabra.
3. **Texto ámbar sobre papel o blanco** con `ambar-500` (2.1:1): para texto se usa `ambar-800`.
4. **Texto blanco sobre ámbar**. Jamás.
5. **Sobre fondo negro a pantalla completa**, en degradados dorados o con brillos: es Binance y es casino.
6. En el **rótulo de Modo práctica**: siempre añil.
7. En la **pantalla «Respira»** (P5): papel y salvo; el ámbar ahí sube el pulso.

**Reglas que no cambian**
- Ladrillo solo para Frenar y el sello FRENADO. Nunca de decoración, nunca en gráficos.
- Añil solo para Modo práctica y Vista previa.
- Éxito y Frenar se acercan en protanopía (ΔE 11): **siempre** check + «a salvo» y mano + «frenar».
- Las «a» y la wincha son decorativas (`aria-hidden`); el dato (horas, fecha) va en texto AA.
- Botón ámbar sobre papel = borde tinta 2 px + canto tinta 4 px. Sobre ámbar, el botón es tinta con texto ámbar miel.

## 5. Decisiones para el equipo

1. **¿Ámbar como marca, sabiendo que también es la espera?** Es la apuesta: «Awanta = la pausa». Si en la prueba con 3–5 personas alguien lee el ámbar como «algo anda mal», el plan B es mover el ámbar de marca hacia ají más rojo… que choca con Frenar. Por eso hay que probarlo pronto, con la cabecera de P3 y la notificación.
2. **Binance.** Mostrar la miniatura de 2 m a 5 personas junto a Binance y preguntar «¿qué app es?». Si más de 1 dice Binance, se sube el naranja (`#F58A1F`) y se refuerza el papel.
3. **Chicha como campaña, no como sistema.** Los carteles chicha pueden ser la gráfica de lanzamiento (afiches «AWANTAAA» con un artista chicha, con crédito y pago), sin tocar la paleta del producto.
4. **Icono de app**: baúl tinta sobre ámbar pleno. Es lo que más se repite y lo que se reconoce en la pantalla del celular.
5. **La historia de las lomas (B)** es buena para el pitch y para la página «Por qué Awanta», aunque no sea la paleta.
