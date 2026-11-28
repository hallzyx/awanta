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

## Recomendación

**La Mano** como marca principal, con el **nudo abierto del Quipu** en el recibo on-chain y en el relato del pitch. Chicha puede vivir como capa de campaña (afiches y stickers para WhatsApp) sin ser la marca de la app.

Por qué: es la única que explica el producto sin texto (palma = «aguanta»), funciona para Camila y para Don Julio, tiene el ícono más fuerte en tamaño chico y se siente fintech de primer nivel sin caer en morado (Yape, Nubank, Phantom) ni en verde (Wise, Cash App). Además, mantener para frenar pone fricción buena justo donde importa.

## Decisiones para pasar a la landing

1. Elegir territorio: uno solo, o La Mano con préstamos (el nudo del Quipu, la tecla roja del Tablero).
2. Validar con 3 a 5 personas reales que la palma se lea como «espérate» y no como «prohibido».
3. Fijar el texto del botón de frenar («Frenar», «No fui yo, frenar») y si frenar es tocar o mantener.
4. Definir cómo se rotula «Modo práctica» en la landing y en la app.
5. Confirmar fuentes (todas son Google Fonts con licencia OFL) y si el wordmark se dibuja a medida.

## Archivos

- `svg/`: wordmark e ícono de app de cada propuesta (`NN-nombre-wordmark.svg`, `NN-nombre-icono.svg`). El texto está convertido a trazos, así que no dependen de fuentes.
- `maquetas/`: un HTML de 1920×1080 por slide (`00-portada` … `06-comparacion`). Cargan Google Fonts y referencian `../svg/`.
- `capturas/`: PNG @2x de cada slide, hechos con Playwright (`00-portada.png` … `06-comparacion.png`).
