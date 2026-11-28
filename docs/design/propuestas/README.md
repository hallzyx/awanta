# Awanta: cinco territorios de marca (ronda de propuestas)

Ronda nueva, desde cero. No retoma nada de las rondas anteriores (crema, café, naranja ni el arco). Son cinco territorios distintos, no cinco variaciones de color. Cada uno incluye idea, sensación en 3 segundos, paleta, tipografía, wordmark e ícono, la pantalla de inicio con un retiro en espera y su botón de frenar, el hero de la landing, un gesto firma, para quién funciona y el riesgo principal.

Deck (artifact privado de Slides): https://claude.ai/artifact/MXmQ7Vb3bH3Z2qdQN7iii7

## Las cinco

| # | Territorio | Idea | Dominante | Tipografía | Gesto firma | Mejor para | Riesgo |
|---|---|---|---|---|---|---|---|
| 01 | **Quipu** | El primer ledger fue andino; Awanta es su versión on-chain. | Noche índigo `#0E1027` + cochinilla `#FF2D6F`, turquesa `#35E0C8` | Instrument Serif, Instrument Sans, IBM Plex Mono | El nudo abierto: un retiro en espera es un nudo que se ajusta al salir o se corta al frenar | Camila | Abstracto; puede irse a museo o artesanía |
| 02 | **Chicha** | Suena a calle, cuida como bóveda: el afiche chicha hecho sistema financiero. | Negro pista `#0B0A10` + amarillo `#FFE81A`, magenta `#FF2A93`, verde flúor `#19F28C` | Anton, Archivo (ancho variable) | El afiche-recibo compartible (¡FRENADO!) | Don Julio y el boca a boca | Casino o fiesta; oficio de rotulistas reales |
| 03 | **La Mano** | La palma que dice «espérate un toque». | Azul Awanta `#1E3CFF` + nube `#F4F6FF`, tinta `#0A0E33`, lima `#D8FF3C` | Bricolage Grotesque, Inter | Mantener la palma 1 s para frenar | Ambos, sobre todo Don Julio | Azul genérico si la mano no lidera; la palma puede leerse como «prohibido» |
| 04 | **Lumen** | El tiempo es la cerradura: una bóveda con reloj que brilla de noche. | Verde bóveda `#071F1A` + lume `#BFFFE6`, acero `#6F8C83`, alarma `#FF4D3D` | Michroma, Hanken Grotesk | El bisel que se cierra alrededor del retiro en espera | Camila | Frío, lejano, poco peruano |
| 05 | **Tablero** | Controles de verdad: una perilla para tus reglas y una tecla roja para frenar. | Aluminio `#D7DAD9` + carbón `#16181B`, tecla roja `#FF2E25`, LED `#2BD66B` | Geist, Geist Mono | La única tecla roja, con relieve y vibración; perilla de presets | Camila y los jueces | Se parece a Teenage Engineering o Nothing; puede parecer un juguete |

En los cinco, «Modo práctica» se rotula siempre en la pantalla de inicio, con el lenguaje de cada territorio: cinta, píldora, LED, rótulo de esfera o etiqueta punteada. Ningún texto promete «seguro» ni «garantizado».

## Híbridos sobre La Mano (segunda ronda)

El equipo eligió La Mano como base. Hay dos híbridos, y en los dos el gesto firma es **mantener presionada la palma 1 s para frenar**. La palma se llena con vibración suave mientras se llena y fuerte al frenar; si se suelta antes, no pasa nada. El texto del botón es «Mantén la palma para frenar»: enseña el gesto antes de intentarlo (un tap no hace nada) y repite la marca.

| | Entra | Se queda afuera | Mejor para | Riesgo |
|---|---|---|---|---|
| **03A La Mano + Quipu** (`07-mano-quipu`) | Nudo abierto = retiro en espera, solo donde hay tiempo (cuenta regresiva, historial «Mi cuerda», recibo on-chain verificable como cuerda); IBM Plex Mono en montos, horas y hashes; franja «El primer ledger fue peruano» en la landing y un slide del pitch | Índigo y cochinilla (quinto color), Instrument Serif, cuerdas decorativas, nudos en el ícono | Camila y el pitch, sin perder a Don Julio | Dos metáforas si el nudo sale del «tiempo» |
| **03B La Mano + Tablero** (`08-mano-tablero`) | Tecla roja única con canto y la palma encima; perilla de reglas Tranquilo · Equilibrado · Estricto; módulos y teclas con canto; Geist Mono y barra segmentada | Aluminio dominante, tornillos, LED verde, relieve en todo, lima en el freno, rojo sobre azul | Don Julio, con acabado premium | Tres acentos (azul, rojo, lima) que pueden volverse juguete o parecerse a Teenage Engineering |

En 03B cada color tiene un solo trabajo: el rojo es solo para frenar y siempre va sobre superficie clara; la lima queda como luz de «Modo práctica». Nuevo ícono con canto de tecla: `svg/08-mano-tablero-icono.svg`. Sistema de nudos de 03A: `svg/07-mano-quipu-nudos.svg`. El wordmark no cambia en ninguno de los dos.

## Veredicto final

**La Mano + Quipu, sumando del Tablero solo la perilla de reglas con palabras.**

- **Frente a La Mano pura:** a La Mano pura le falta una forma de mostrar el tiempo y la prueba on-chain, que es lo que distingue a Awanta frente a los jueces de Solana. El nudo lo resuelve sin tocar la paleta ni el ícono.
- **Frente a Mano + Tablero completo:** la tecla roja suma un tercer acento que le disputa el freno a la lima y empuja hacia Teenage Engineering.

Chicha puede seguir como capa de campaña.

## Decisiones pendientes

1. Validar con 3 a 5 personas que «Mantén la palma para frenar» se entienda a la primera y que la palma no se lea como «prohibido».
2. Probar la duración del mantener (0,8 / 1 / 1,5 s) y la vibración en Android de gama baja.
3. Texto de los avisos de Telegram («No fui yo: mantén para frenar»).
4. Nombre del historial: «Mi cuerda» o «Movimientos».
5. Qué verificador on-chain abre el recibo.
6. Si el nudo aparece también en el Modo simple de Don Julio.
7. Fuentes (todas de Google Fonts, licencia OFL) y si el wordmark se dibuja a medida.

## La Mano · versión final (`09-mano-final`)

Tiene la misma estructura y la misma densidad que el slide original de La Mano (`03-mano`). La paleta (`#1E3CFF` azul, `#F4F6FF` nube, `#0A0E33` tinta, `#D8FF3C` lima), la tipografía (Bricolage Grotesque e Inter), el wordmark y el ícono son los originales. Sobre esa base suma dos cosas:

- **Perilla de reglas:** va junto al saldo, en el lugar de la antigua línea «Sale al toque hoy». Dice «Equilibrado · $200 al toque hoy» y debajo «Tranquilo · Equilibrado · Estricto». El indicador es una cápsula lima, con la misma forma que los dedos de la palma.
- **Quipu simbólico:** aparece en un solo lugar. Es una cuerda fina dentro del retiro en espera, con un nudo abierto blanco que marca el avance.

El gesto sigue siendo el mismo: «Mantén la palma para frenar», 1 segundo, con vibración. Se recuperaron «En 3 segundos», «Gesto firma», «Funciona mejor para» y «Riesgo principal», adaptados a lo nuevo. Quedan fuera la tecla roja, el aluminio y los tornillos.

### Densidad: 03 original frente a 09 final

Conteo hecho con Playwright sobre el texto visible de cada zona. Los elementos son nodos con texto, más las imágenes y los SVG.

| Zona | Palabras 03 | Palabras 09 | Δ | Elementos 03 | Elementos 09 | Δ |
|---|---|---|---|---|---|---|
| Izquierda (título, bajada, En 3 segundos, paleta, tipografía) | 105 | 107 | +2 % | 22 | 22 | 0 % |
| Centro (móvil completo) | 65 | 61 | −6 % | 29 | 31 | +7 % |
| Derecha (wordmark e ícono, hero, gesto firma, para quién, riesgo) | 127 | 124 | −2 % | 20 | 20 | 0 % |

## Archivos

- `svg/`: wordmark e ícono de app de cada propuesta (`NN-nombre-wordmark.svg`, `NN-nombre-icono.svg`). El texto está convertido a trazos, así que no dependen de fuentes.
- `maquetas/`: un HTML de 1920×1080 por slide (`00-portada` … `06-comparacion`, más los híbridos `07-mano-quipu`, `08-mano-tablero` y la versión final `09-mano-final`). Cargan Google Fonts y referencian `../svg/`.
- `capturas/`: PNG @2x de cada slide, hechos con Playwright (`00-portada.png` … `09-mano-final.png`; `06-comparacion.png` ya incluye los híbridos).

## Landing (`10-landing.md`)

La landing de producción con La Mano vive en `app/src/app/(inicio)/` y `app/src/components/landing/`. Estructura, tokens, componentes, Lighthouse medido y decisiones: `10-landing.md`.

## App (`11-app.md`)

La app `/app` con La Mano (web y móvil tipo app nativa), PWA, conexión real al programa en devnet, e2e con firmas, Lighthouse, auditoría de Nielsen y pendientes: `11-app.md`.
