# Awanta · Recomendación

## Territorio elegido: A «La Tapa», con el sello de B y la frase de calle de C (solo en redes)

**Por qué es el más memorable:** es el único de los tres que tiene **una forma** propia, el arco-tapa, y no solo una paleta o una letra. Una forma se recuerda aunque cambie el color, y esta forma es literalmente el producto (un baúl). En la prueba sin nombre fue la que agrupó 5 de 5 pantallas como una sola familia frente a 9 marcas de pago y cripto (`02-prueba-sin-nombre.md`).

**Por qué es el más empático:**
- **Camila** (27, miedo a que le roben el celular o a firmar algo malo) abre la app y lo primero que ve es una tapa cálida con su saldo y, debajo, en el mismo sitio de siempre, cuánto arriesga como máximo hoy. Nada de oscuro ni de neón que le recuerde el susto de su amiga.
- **Don Julio** (52, no técnico) tiene Atkinson Hyperlegible, números grandes en serif, botones de 56–60 px y un solo rojo en toda la app: si ve rojo, hay algo que tocar para frenar. El gesto de mantener presionado evita que lo apuren o que toque sin querer.
- B (cuaderno) era cálido pero poco legible e informal con la plata. C (chicha) era el más peruano, pero grita y se parece a un casino. A es cálido **y** sereno.

## Top 5 activos distintivos (en orden)
1. **El arco-tapa** (forma): saldo, espera, recibo, salvar, ícono y sticker.
2. **Lúcuma `#F2A65A` + café `#2A1C14` sobre crema `#FBF4EA`** (color), con la regla del 25 % lúcuma sobre el pliegue.
3. **El gesto «Aguanta»**: mantener presionado mientras la tapa se llena, con la háptica a-guan-ta.
4. **Montos en Fraunces suave** + interfaz en Atkinson Hyperlegible.
5. **La cinta punteada del peor caso** bajo la tapa, y el **sello** del recibo.

## Tokens listos para aplicar

### Variables CSS
```css
:root{
  /* superficie */
  --aw-crema:#FBF4EA; --aw-crema-2:#F5E9D8; --aw-blanco:#FFFFFF; --aw-linea:#E8DCCB;
  /* marca */
  --aw-lucuma:#F2A65A; --aw-lucuma-suave:#F7D9B4; --aw-lucuma-tostada:#9A4F12;
  /* tinta */
  --aw-cafe:#2A1C14; --aw-cafe-2:#6B5547;
  /* acción exclusiva */
  --aw-grana:#B3261E; --aw-grana-hover:#8F1D17;
  /* estados del dinero */
  --aw-hoja:#2F6B3B; --aw-hoja-suave:#DCEBDD;   /* salió / disponible / a salvo */
  --aw-piedra:#5E5A57; --aw-piedra-suave:#ECE9E6; /* frenado */
  /* espera = lúcuma-suave + café */
  /* honestidad (solo cinta rayada) */
  --aw-tiza:#1E5A8A; --aw-tiza-suave:#E3EEF6;
  /* forma */
  --aw-arco: 50% 50% 22px 22px / 72px 72px 22px 22px;
  --aw-arco-alto: 50% 50% 22px 22px / 140px 140px 22px 22px;
  --aw-radio: 18px; --aw-pildora: 999px;
  /* tipo */
  --aw-font-display:"Fraunces", Georgia, serif;
  --aw-font-ui:"Atkinson Hyperlegible", system-ui, sans-serif;
  /* movimiento */
  --aw-ease-tapa:cubic-bezier(.34,1.56,.64,1); --aw-dur-tapa:420ms; --aw-hold:3000ms;
  /* tacto */
  --aw-tap-min:44px; --aw-tap-cta:56px;
}
```

### Tailwind `theme.extend` (Tailwind v4: equivalente en `@theme`)
```js
theme: { extend: {
  colors: {
    crema:{DEFAULT:'#FBF4EA',2:'#F5E9D8'}, linea:'#E8DCCB',
    lucuma:{DEFAULT:'#F2A65A',suave:'#F7D9B4',tostada:'#9A4F12'},
    cafe:{DEFAULT:'#2A1C14',2:'#6B5547'},
    grana:{DEFAULT:'#B3261E',hover:'#8F1D17'},
    hoja:{DEFAULT:'#2F6B3B',suave:'#DCEBDD'},
    piedra:{DEFAULT:'#5E5A57',suave:'#ECE9E6'},
    tiza:{DEFAULT:'#1E5A8A',suave:'#E3EEF6'},
  },
  fontFamily:{ display:['Fraunces','Georgia','serif'], ui:['"Atkinson Hyperlegible"','system-ui','sans-serif'] },
  borderRadius:{ arco:'50% 50% 22px 22px / 72px 72px 22px 22px', 'arco-alto':'50% 50% 22px 22px / 140px 140px 22px 22px', tarjeta:'18px' },
  minHeight:{ tap:'44px', cta:'56px' },
  transitionTimingFunction:{ tapa:'cubic-bezier(.34,1.56,.64,1)' },
}}
```
```css
/* Tailwind v4 */
@theme {
  --color-crema:#FBF4EA; --color-crema-2:#F5E9D8; --color-linea:#E8DCCB;
  --color-lucuma:#F2A65A; --color-lucuma-suave:#F7D9B4; --color-lucuma-tostada:#9A4F12;
  --color-cafe:#2A1C14; --color-cafe-2:#6B5547;
  --color-grana:#B3261E; --color-grana-hover:#8F1D17;
  --color-hoja:#2F6B3B; --color-hoja-suave:#DCEBDD;
  --color-piedra:#5E5A57; --color-piedra-suave:#ECE9E6;
  --color-tiza:#1E5A8A; --color-tiza-suave:#E3EEF6;
  --font-display:"Fraunces", Georgia, serif; --font-ui:"Atkinson Hyperlegible", system-ui, sans-serif;
  --radius-arco:50% 50% 22px 22px / 72px 72px 22px 22px;
  --ease-tapa:cubic-bezier(.34,1.56,.64,1);
}
```

## Reglas de uso
- **Arco** solo para: tapa del saldo, espera de un retiro grande, mantener para salvar o confirmar, recibo, ícono y sticker. Como mucho **un arco grande por pantalla**.
- **Lúcuma** para superficies y nunca para texto: siempre texto café encima.
- **Grana** solo para **Frenar** (botón, enlace, ícono de palma en el botón). Un retiro frenado se ve en **piedra** con sello «FRENADO».
- **Cinta rayada tiza** fija arriba en toda pantalla de Modo práctica, y en Llevar a soles con el texto «VISTA PREVIA · No conectado a ningún exchange».
- **Peor caso** siempre bajo la tapa del Inicio, con borde punteado café.
- Montos en Fraunces 800 y ≥ 40 px en pantallas de foco. Interfaz en Atkinson ≥ 16 px (≥ 20 px en Modo simple).
- Objetivos táctiles ≥ 44 px; acciones principales de 56–60 px.

## Reglas de NO uso
- No usar modo oscuro, degradados, neón, monedas, cohetes, candados metálicos ni escudos 3D.
- No poner arcos en chips, filas o botones normales (se gasta la forma).
- No usar lúcuma de fondo con texto lúcuma-tostada de menos de 24 px (4.44:1).
- No poner rojo o grana en saldos, montos negativos ni errores de formulario. Los errores van en café con ícono y texto claro.
- No escribir «seguro», «garantizado», «100 %», «wallet», «vault», «timelock», «gas», «panic» ni «pánico».
- No usar la frase de calle «¡Aguanta, causa!» dentro del flujo de dinero (solo en redes o stickers).

## Plan de implementación (más identidad por hora)
Orden pensado para la hackathon. Cada paso se nota más que el anterior por hora invertida.

| # | Qué | Por qué primero | Tiempo |
|---|---|---|---|
| 1 | **Tokens + fuentes** (crema, café, lúcuma, Fraunces, Atkinson) en `globals.css`/`@theme` | Cambia toda la app de golpe | 30 min |
| 2 | **Símbolo, wordmark, ícono y favicon** (SVG en `public/` y `app/icon.svg`) | Es lo que aparece en todas partes y en el OG | 30 min |
| 3 | **Inicio:** tapa lúcuma con el saldo + cinta punteada del peor caso + 3 acciones | Es la pantalla del demo y de las capturas | 45 min |
| 4 | **Retiro en espera:** arco relleno que se llena + botón grana «No fui yo, frenar» con palma | Es el clímax del demo (1:10–1:50) | 45 min |
| 5 | **Poner todo a salvo:** el gesto «Aguanta» (mantener 3 s, llenar, háptica) | Es el activo que la gente va a contar | 40 min |
| 6 | **Recibo:** cabecera arco lúcuma + sello + datos; también la OG image | Se comparte por WhatsApp: es marca gratis | 40 min |
| 7 | **Landing `/`:** arco-ventana con el peor caso + titular Fraunces + cinta | Primer contacto del jurado | 60 min |
| 8 | **Barra inferior:** Inicio (arco), Movimientos, Seguridad, Más; ícono activo con relleno lúcuma | Coherencia | 20 min |
| 9 | **Movimientos, Seguridad, Más, Crear, Sacar, Recibir, Soles:** tokens, chips de estado, cinta rayada | Coherencia sin arcos nuevos | 60–90 min |

## Tres decisiones que el equipo debe tomar
1. **¿«Aguanta» como verbo en la interfaz?** Proponemos usarlo en el gesto («aguanta… ¡listo!») y en las alertas («Aguanta un toque»), pero no como estado («en awanta»). Hay que probarlo con 3–5 personas: ¿lo leen como cuidado o como bloqueo?
2. **¿Mantener presionado también para confirmar retiros grandes, o solo para Poner todo a salvo?** Si va en ambos, el gesto se vuelve más firma, pero añade fricción en una acción frecuente de Camila. Recomendamos solo para salvar (y como opción en el preset Estricto).
3. **Tagline.** Proponemos **«Tu plata, con tapa.»** (y como bajada: «Lo grande, aguanta.»). Descartamos «Tu baúl seguro» y «tu plata está segura» porque prometen seguridad, y el PRD prohíbe prometer «seguro». ¿El equipo acepta reemplazar los candidatos del PRD?

---

## Aplicado en `app/` (28 nov 2026)
**Qué se cambió respecto a lo que había y por qué** (sin tocar `VaultClient` ni la lógica mock):

| Antes | Ahora | Por qué |
|---|---|---|
| Fondo gris «panza de burro» con grano, tinta casi negra, verde «calma» como color principal | Crema `#FBF4EA`, café `#2A1C14` y **lúcuma** `#F2A65A` dominante; verde (hoja) solo para «salió / a salvo» | El gris y el verde eran intercambiables con bancos y fintech; la lúcuma es la que se reconoce sin nombre |
| Bricolage Grotesque + Figtree + IBM Plex Mono | **Fraunces** (SOFT 100) + **Atkinson Hyperlegible** | Calidez de letrero y legibilidad para Don Julio; dos familias en lugar de tres |
| La palabra estirada «Awantaaa» (`estiron.tsx`, borrado) y la wincha de horas con marcas de regla | **Arco-tapa** (`components/arco.tsx`): `ArcoEspera`, que se llena, y `ArcoVentana`, el baúl con correa y pestillo; la wincha pasa a ser la **costura** punteada | Un solo activo de forma, que además *es* el producto |
| Baúl con reloj de arena en el broche; ícono de reloj de arena para la espera | Símbolo **tapa + correa + pestillo**; íconos de espera, inicio, seguridad y baúl dibujados desde el arco | Fuera clichés (reloj de arena, candado, escudo) |
| «Poner todo a salvo» en botón rojo con barra horizontal | **Gesto «Aguanta»**: una tapa alta que se llena de lúcuma desde abajo durante 3 s; háptica `[18,70,18,70,60]`; contador «Aguanta… 3» | El nombre convertido en gesto; el rojo queda solo para frenar |
| Sello FRENADO en rojo ladrillo; «frenado» en rojo en Movimientos | Sello **café**; «frenado» en **piedra** | Frenar es una acción tuya, no un estado alarmante del dinero |
| Chip y banda de Modo práctica y Vista previa en azul liso o en negro | **Cinta rayada tiza** (rayas + rótulo) en el encabezado, la landing y Llevar a soles | La honestidad se reconoce por la forma, no solo por el color |
| Tagline «Tu plata, con freno de mano» | **«Tu plata, con tapa.»** (+ «Lo grande, aguanta.») | Usa el activo; no promete «seguro» |

**Archivos tocados:** `src/styles/tokens.css`, `tailwind.config.ts`, `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/opengraph-image.tsx`, `src/app/icon.svg`, `public/{awanta-logo,awanta-logo-mono,awanta-symbol,favicon}.svg` (wordmark en contornos de Fraunces 800), `src/components/{arco (nuevo), brand, countdown, hold-button, icons, landing-hero, presets, recibo, wincha}.tsx`, `src/copy/{es-PE,landing}.ts` y las pantallas `app/{page,inicio,retiro (vía Countdown),salvar,sacar,mas,seguridad,movimientos,soles,recibo/[id]}`. Se borró `src/components/estiron.tsx` y su CSS (y el del reloj de arena). Los nombres de tokens antiguos (`calma`, `espera`, `frenar`, `practica`, `cielo`…) se mantienen como **alias** de la paleta nueva para no romper componentes. Conviene renombrarlos después del hackathon.

**Pendiente (orden sugerido):** una tapa-resumen en Movimientos, la imagen OG del recibo con tapa y sello, renombrar los alias de tokens y revisar las ilustraciones de la landing (sección «Así te avisa») para usar la tapa en lugar de tarjetas planas.
