# 00 · Crítica del diseño actual (landing + P4/P5)

> Revisado sobre `landing2-hero.png` / `landing2-desktop.png` (1440 px) y `docs/design/screenshots/p4-retiro-en-espera-390.png`. Sin anestesia: el trabajo es ordenado, accesible y honesto. Y por eso mismo nadie lo va a recordar.

## El veredicto en una línea
**Si tapas el logo, esta landing puede ser de una app de meditación, de un neobanco o de un seguro de mascotas.** Lo único que es de Awanta es la palabra «awanta», y la página no la usa.

## Lo que es intercambiable (y por qué)

| # | Elemento visible | Problema |
|---|---|---|
| 1 | **Hero «texto a la izquierda + tarjeta de teléfono a la derecha»** | Es la plantilla de toda fintech de 2021 a 2026. La tarjeta flota con sombra difusa y radio de 24 px, como un mockup de Dribbble. El ojo la reconoce como «la parte de la imagen» y no la lee. |
| 2 | **«Tu plata, *con freno de mano*.» en Fraunces itálica con subrayado ámbar dibujado** | El tagline es bueno; el tratamiento no. La serif itálica con subrayado es el gesto de marca de Headspace, Mercury, Ramp, Notion... Le pone voz de revista cuando la marca es voz de calle. El freno de mano se *dice* y nunca se *ve* ni se *toca*. |
| 3 | **Eyebrow «Baúl de dólares digitales (USDC) en Solana» en píldora verde** + tres checks («Código abierto · Reglas públicas · Awanta nunca puede mover tu plata») | Patrón SaaS de manual. Los tres checks tienen el mismo peso visual que un «Sin tarjeta de crédito». La frase más fuerte de la página («Awanta nunca puede mover tu plata») está en 15 px gris. |
| 4 | **«Cómo funciona»: tres tarjetas idénticas numeradas 1·2·3 con ícono** | La rejilla de tres es el relleno por defecto de cualquier landing. La regla central del producto («lo pequeño sale, lo grande espera») queda al mismo nivel que «guarda tus dólares». |
| 5 | **Historia de Camila como línea de tiempo vertical con puntos de colores** | El contenido es lo mejor de la página (sábado, 11:41 p. m., laptop robada) y el formato lo enfría: parece un changelog. Una historia de miedo y alivio contada como `<ol>` con fechas. |
| 6 | **Presets: otra rejilla de tres tarjetas** con el del medio resaltado | Es una tabla de precios SaaS (Basic / **Pro** / Enterprise). Inconscientemente dice «elige tu plan», justo la asociación comercial que no queremos. |
| 7 | **«Qué puede / qué NO puede»: dos columnas con checks y equis** | Es honesto, bien. Pero visualmente es otra tabla comparativa de «nosotros vs. ellos». |
| 8 | **Bloque verde oscuro «No te pedimos que nos creas»** con íconos en cuadritos + recibo pequeño a la derecha | El recibo, que es la prueba, aparece como ilustración de esquina a 340 px. El patrón es «sección oscura de features con mockup». |
| 9 | **FAQ en acordeón con «+»** y CTA final en caja verde con texto centrado | Fin de página de plantilla Tailwind UI. |
| 10 | **Paleta arena + verde azulado + ámbar + serif** | Es la paleta «fintech tranquila» (Wealthsimple, Monzo «calm», apps de bienestar). Es correcta para la calma, pero no tiene nada de Lima ni de la calle. |
| 11 | **Ritmo** | Ocho secciones con el mismo *padding*, el mismo eyebrow en mayúsculas verdes y el mismo título serif. No hay ni un momento de sorpresa ni un cambio de escala. Todo pesa igual, así que nada pesa. |

## Lo que sí funciona y debe sobrevivir
1. **El freno de mano y el «No fui yo, frenar» en ladrillo como único rojo.** Es la mejor decisión del sistema: el rojo como devolución de control y no como alarma. Se queda en cualquier dirección.
2. **El ámbar como color de la espera** («hay tiempo», no «peligro») y el contador grande `23 h 41 min` con la hora exacta debajo (P4). Es calma funcional.
3. **El banner y la píldora de «Modo práctica» en azul pizarra**, presentes en hero, tarjeta y CTA. Honestidad visible. No negociable.
4. **El copy.** «Tu app de pagos es para gastar; Awanta es para guardar», «Mientras espera, tu plata sigue en tu baúl», «Lo peor que pudo pasar ese día: 30 USDC». El texto ya tiene la voz; el diseño no la acompaña.
5. **El contenido de la historia de Camila** (sábado, 11:41 p. m.) y la idea del **recibo tipo comprobante**. Ambos son material de identidad desperdiciado.
6. **Accesibilidad**: contrastes documentados (tinta 14:1, ladrillo 6.1:1), tamaños generosos y nada que parpadee. Cualquier rediseño debe igualarlo.
7. **El símbolo del baúl con el reloj de arena en el broche.** Bien pensado, aunque a 24 px en la nav no se luce.

## Lo que falta: la identidad que ya tenemos y no mostramos
- **La voz oral peruana.** «Awanta» = «¡aguanta!», «espérate un toque». En la página solo aparece al final, en la caja del CTA. Debería ser lo primero que se escucha.
- **El gesto.** «Freno de mano» es una acción física: jalar. La página no tiene nada que se jale.
- **La espera como protagonista.** La cuenta regresiva es lo que ningún otro producto tiene (los neobancos venden *inmediatez*). Aquí aparece encogida dentro de una tarjeta.
- **El comprobante.** Para Camila y Don Julio, el voucher de Yape y la boleta son el lenguaje de confianza que ya conocen. En la landing es un adorno de 340 px.
- **Escala y riesgo.** No hay un solo elemento tipográfico que ocupe la pantalla. Lo «sereno» se volvió «tímido».

## Diagnóstico
El sistema «Vecino sereno» resolvió bien **la pantalla del peor minuto** (P4/P5) y se usó tal cual en **la pantalla del primer minuto** (la landing), donde el trabajo es otro: ser recordado y darle confianza a un extraño. La regla de `01-brand.md` lo dice («la marca se luce en la bienvenida, no en la emergencia») y la landing no la cumplió: en la bienvenida la marca también susurra.

**Corolario para el rediseño:** podemos ser ruidosos en la landing y en P1, y conservar la calma (con la misma idea, pero a volumen bajo) en P3–P6.
