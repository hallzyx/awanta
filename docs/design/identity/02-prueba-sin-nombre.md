# Prueba «sin nombre» · Territorio A «La Tapa»

## Método
1. Versiones de las maquetas con **logo y nombre tapados** (bloques café sobre el wordmark y la palabra «Awanta»; símbolo oculto): `identity-a.html?oculto` → `screenshots/identity-a-oculto-{1440,390}.png`, y recortes por pantalla `screenshots/nn-a-*.png`.
2. **Capturas reales a 390 px** (Playwright, chromium, UA móvil, `es-PE`, 28 nov 2026) de 9 marcas de pago y cripto que usa la gente en LatAm: **Yape, Plin, Nubank, Mercado Pago, Binance, Lemon, Belo, Bitso y Ripio** (`screenshots/comp-*.png`). **Las 9 cargaron**, ninguna falló. Ojo: son sus **landings web**, no las pantallas de sus apps (no hay acceso a las apps). Algunas muestran banners de cookies o de idioma y Nubank salió en portugués (Brasil).
3. Lámina con todo desenfocado (blur 7 px) y mezclado: `prueba-sin-nombre.html` → `screenshots/prueba-sin-nombre-1440.png` (v1) y `screenshots/prueba-sin-nombre-v2-1440.png` (v2, después de reforzar). Con `?mudo` se ocultan las etiquetas, para probar con personas.

## Resultado honesto
**v1 (primer intento):** de las 5 miniaturas de Awanta, **2 se reconocían al instante** (Inicio, por la tapa lúcuma; Espera, por el arco) y **3 no**:
- **Landing a 390:** el arco quedaba bajo el pliegue y el primer pantallazo era crema con texto café, intercambiable con el beige de Bitso.
- **Recibo:** blanco con texto. Se perdía.
- **Poner todo a salvo:** crema plano, con la lúcuma solo en una franja al final.

**Correcciones (v2):** el arco va primero en la landing móvil, el recibo lleva una cabecera lúcuma y el botón «mantener 3 s» se volvió un arco grande. De ahí salió la **regla del 25 % lúcuma** sobre el pliegue.

**v2:** **5 de 5** pantallas de Awanta se agrupan como una sola familia y no se confunden con ninguna de las 9: son las únicas cálidas, con una cúpula naranja apagada sobre crema. Las demás se reparten entre morado (Yape, Nubank, Ripio), oscuro (Binance, Plin), amarillo (Mercado Pago), verde fluor (Lemon), blanco plano (Belo) y beige con azul (Bitso).
**Punto débil que queda:** la pantalla de **Espera** se lee más por el **rojo grana** del botón que por el arco (trazo fino). Desenfocada, una tarjeta crema con un botón rojo podría ser cualquier app. → En la implementación, el arco de espera pasa a ser un **arco relleno** (tapa lúcuma) y no un trazo.

## Puntuación por activo (0 = no aporta sin nombre, 3 = lo reconoce solo)
| Activo | Puntaje | Por qué | Qué reforzaría |
|---|---|---|---|
| Color lúcuma + crema + café | **3** | Desenfocado, es lo primero que separa a Awanta de las 9 | Mantener la regla del 25 %; no dejar que el blanco puro se coma la pantalla |
| Forma arco-tapa | **3** | La cúpula se ve incluso a 7 px de blur, y es la «firma» | Usarla rellena, no en trazo; reservarla para saldo, espera, recibo y salvar |
| Tipografía Fraunces en montos | **1** | Sin desenfoque se nota mucho (montos serif); desenfocada se pierde | Montos aún más grandes (≥ 54 px) y la palabra en cursiva lúcuma-tostada en cada titular grande |
| Cinta punteada del peor caso | **1** | Se nota de cerca, no en miniatura | Ponerla siempre en el mismo sitio (bajo la tapa), para que sea memoria de uso y no de vista |
| Sello de comprobante | **2** | En el recibo funciona como objeto que se comparte por WhatsApp | Sello girado y grande en el recibo compartible (OG image) |
| Gesto «aguanta» (mantener y llenar) | **n/a en estático · 3 esperado en uso** | Solo se prueba en movimiento | Probarlo en el demo en vivo: es el momento que la gente va a contar |
| Grana de Frenar | **1 para marca · 3 para función** | Se reconoce como «botón de parar», no como «Awanta». Es lo correcto: es funcional | No subir su presencia; que nunca domine sobre la lúcuma |
| Cinta rayada de Modo práctica | **2** | Las rayas tiza son únicas y honestas, pero son un rótulo, no la marca | Mantenerla fina; que no compita |

**Conclusión:** con el nombre tapado, Awanta **se reconoce por color + forma** (dos activos en 3/3). La tipografía y la voz suman de cerca, pero no a distancia. Lo que más hay que vigilar es que la lúcuma no se diluya cuando se implementen pantallas con mucho contenido (Movimientos, Seguridad, Más).

---

## Repetición sobre lo implementado (app/ real, 28 nov 2026)
**Método:** `next build` + `next start`, Playwright a 390 px @2x (app y landing) y 1440 px (landing y app en marco de teléfono), con scroll completo antes de las capturas de página entera. Con `--oculto`, el script oculta el wordmark y todos los símbolos y reemplaza la palabra «awanta» por bloques. Capturas en `app/docs-screenshots/id-*.png` (con nombre) y `id-nn-*.png` (sin nombre). Lámina: `prueba-sin-nombre-implementado.html` → `app/docs-screenshots/id-prueba-sin-nombre-1440.png`. Se reusan las mismas 9 capturas de competencia (`id-comp-*.png`).

**Primera pasada:** de 9 pantallas, se reconocían 5 (Inicio, Retiro en espera, Landing, Recibo, Seguridad). **Poner todo a salvo, Más y Sacar no tenían lúcuma sobre el pliegue**, y Movimientos tenía solo una fila. → Se aplicó la regla del 25 %: «Respira» va dentro de una tapa en Poner todo a salvo, el monto de Sacar se escribe bajo una tapa y Más abre con la tapa «Tu baúl Equilibrado».

**Segunda pasada (final): 8 de 9 se reconocen como Awanta sin nombre** y ninguna se confunde con las 9 marcas. La que queda floja es **Movimientos**: es una lista y solo tiene la fila lúcuma del retiro en espera, así que con el baúl vacío de retiros sería crema plano. Tampoco tienen tapa Recibir ni los pasos del onboarding (Crear). Se dejaron sin tapa a propósito, para no gastar la forma, y se leen por el crema + café + Fraunces, que de cerca alcanza pero desenfocado no.

| Activo (implementado) | 0–3 | Nota |
|---|---|---|
| Lúcuma + crema + café | **3** | Se separa de las 9 marcas al instante |
| Arco-tapa | **3** | Inicio, espera (arco que se llena), salvar, recibo, Sacar, Más, Seguridad, bienvenida y landing |
| Gesto «Aguanta» (mantener, la tapa se llena, háptica) | **3 en uso** | Funciona en vivo; en captura estática solo se ve la tapa |
| Fraunces en montos y titulares | **2** | Ahora es omnipresente; de cerca es firma, desenfocado no |
| Cinta punteada del peor caso / costura | **1** | Memoria de uso, no de vista |
| Grana de Frenar | **1 marca / 3 función** | Solo en el freno (Movimientos usa piedra para «frenado») |

**Qué reforzaría:** (1) en Movimientos, una tapa-resumen arriba («Este mes: 2 movimientos, 1 en espera»); (2) que el recibo compartible por WhatsApp (OG del recibo) lleve la tapa y el sello; (3) un sonido corto de pestillo al completar «Aguanta».
