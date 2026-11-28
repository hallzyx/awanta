# 01 · Marca Awanta

> Fuente de verdad: PRD v1.0 (27 nov 2026). Este documento afina la sección 8.5 («Dirección visual inicial [Supuesto]») y no cambia ninguna decisión marcada [Decidido].

## 0. Decisiones de empatía que guían todo

1. **Diseñamos para el peor minuto, no para el mejor.** La pantalla que importa es la que Camila abre con el corazón acelerado (P4, P5). Ahí van primero la calma visual, una sola acción obvia y el destino con nombre; la marca se luce en la bienvenida, no en la emergencia.
2. **La espera se muestra como un cuidado que se ve.** Hay una hora exacta, una barra que avanza y la frase «tu plata sigue en tu baúl». Nunca un candado frío ni un «bloqueado».
3. **Nadie debe sentir vergüenza de no entender.** Cero jerga, una frase humana antes de cualquier dato técnico y lo técnico siempre opcional («Ver prueba pública»).
4. **El rojo es para frenar, no para asustar.** Usamos un ladrillo apagado y solo en el botón que le devuelve el control a la persona. Las alertas usan el ámbar de la espera, no el rojo.
5. **Honestidad visible.** «Modo práctica» y «Vista previa» son rótulos fijos con color propio (azul pizarra), presentes en todas las pantallas que aplican. No dependen de una nota al pie.

## 1. Esencia

| | |
|---|---|
| **Qué es** | Un baúl para guardar dólares digitales, al lado de tu app de pagos. |
| **Idea central** | *«Espérate un toque»*: una pausa con cariño antes de que salga lo grande. |
| **Rol de marca** | El **vecino de confianza** que te cuida la plata. No es el banco ni el hacker. |
| **Promesa (honesta)** | Lo grande espera y tú decides si sale. *(Sin «seguro», sin «garantizado».)* |
| **Prueba** | Reglas públicas, código abierto, recibos que nadie puede borrar. |

### Personalidad
- **Sereno, no solemne.** Habla bajito cuando hay problema.
- **Cercano, no infantil.** Habla como un pata que sabe del tema, no como una mascota.
- **Firme, no frío.** Las reglas no se doblan, pero te explica por qué.
- **Honesto, no alarmista.** Dice qué no hace antes de que lo preguntes.

**Arquetipo:** el Cuidador con un toque de Sabio de barrio.

### Metáforas
- **El baúl:** algo de casa, heredado, que se abre con calma. No es una caja fuerte de banco. La tapa abombada y el broche lo hacen reconocible incluso a 16 px.
- **El reloj de arena:** la espera de seguridad. Va **dentro del broche** del baúl: la espera *es* la cerradura. Es el corazón del símbolo.
- **La mano que dice «espera»:** se usa como **gesto de voz** («¡aguanta!»), no como ícono. Una mano levantada en una interfaz se lee como «prohibido», justo lo que evitamos.
- **La respiración:** en P5 un círculo que se expande y se contrae (4 s) le da ritmo a la frase «Respira».

## 2. Direcciones visuales evaluadas

### A · «Baúl de la abuela» (artesanal cálido)
Madera, terracota, papel kraft, ilustraciones a mano y tipografía con serifas marcadas.
- **Lo que siente Camila:** nostalgia, calidez. Pero también «¿esto es serio?». Para ella el dinero digital necesita verse **cuidado**, no rústico.
- **Lo que siente Don Julio:** familiaridad. Para él funciona.
- **Riesgo:** la textura y las ilustraciones complejas cuestan horas que no tenemos. Además, el terracota se confunde con el rojo de «Frenar».
- **Veredicto:** descartada por costo y porque choca con el color de frenar.

### B · «Vecino sereno» (calma cálida) ✅ ELEGIDA
Fondo arena (papel), verde azulado profundo «calma», ámbar de reloj de arena para la espera y rojo ladrillo apagado solo para frenar. Títulos con serifa suave (Fraunces), interfaz y números en sans legible (Figtree). Íconos lineales redondeados y mucho aire.
- **Lo que siente Camila:** «esto me cuida». Le recuerda a una app moderna de bienestar y no a un exchange. El verde azulado se lee como estabilidad sin el azul corporativo de banco.
- **Lo que siente Don Julio:** buen contraste y tamaños generosos. Nada brilla ni parpadea.
- **Costo:** bajo. Se hace con tokens, Tailwind y SVG simples, sin ilustración a medida.
- **Veredicto:** elegida.

### C · «Fintech limpia» (azul/blanco, estilo neobanco)
Blanco puro, azul eléctrico, sans geométrica, tarjetas con degradado.
- **Lo que siente Camila:** «otra app cripto/fintech más». Genera desconfianza por asociación con exchanges y con estafas que copian esa estética.
- **Lo que siente Don Julio:** frialdad, «esto es del banco y me va a cobrar».
- **Veredicto:** descartada. Es lo que el PRD llama «caja fuerte de banco», y el azul eléctrico se acerca al «neón cripto».

### Justificación empática de B
El momento crítico de Awanta es una persona asustada viendo un retiro que no hizo. En **B**, esa pantalla tiene fondo cálido, la cifra en tinta oscura, la espera en ámbar (que dice «hay tiempo», no «peligro») y un solo botón ladrillo que dice exactamente qué pasa: «No fui yo, frenar». La paleta trabaja a favor de la calma justo cuando más se necesita, y además **reserva** el rojo para la acción que devuelve el control, así que el rojo no se vuelve ruido.

## 3. Logotipo y símbolo

Archivos en `docs/design/logo/`:

| Archivo | Uso |
|---|---|
| `awanta-symbol.svg` | Símbolo solo (app icon, avatar del bot de Telegram, cabecera compacta) |
| `awanta-logo.svg` | Horizontal a color: símbolo + «awanta» |
| `awanta-logo-mono.svg` | Una tinta (`currentColor`), para recibos impresos o fondos de color |
| `favicon.svg` | Favicon 32 px (versión invertida, simplificada) |

**Anatomía del símbolo**
- Tapa abombada y cuerpo del baúl en **calma-700** (#1F5C55).
- La **ranura** entre tapa y cuerpo es intencional: dice «está cerrado, pero se abre». Tu plata no queda presa.
- El **broche** es una placa clara con un **reloj de arena**: la arena ya cayó (ámbar abajo). Se lee como «el tiempo trabaja para ti».

**Wordmark:** «awanta» en minúsculas, **Fraunces 600** con tracking −0.5. Las minúsculas suenan habladas, como la palabra de la calle de donde viene. El SVG usa `<text>`: **antes de publicar, convertir a contornos** (en Figma, «Outline stroke/text») para no depender de la fuente. Para el hackathon basta, porque la web ya carga Fraunces.

**Reglas rápidas**
- Área libre alrededor del símbolo de al menos 1/4 de su ancho.
- Tamaño mínimo: símbolo de 20 px; logo horizontal de 96 px de ancho.
- Sobre fondo calma-700 se usa la versión mono en arena-50.
- No rotar, no poner degradados, no poner el símbolo en rojo. El rojo es solo para frenar.

## 4. Tagline recomendado

Candidatos del PRD:
1. *Awanta: tu plata, con freno de mano.*
2. *Awanta. Espérate un toque, tu plata está segura.*
3. *Tu baúl seguro.*

**Recomendado: «Awanta: tu plata, con freno de mano.»**
- Es el único **sin la palabra «seguro»**. El PRD (2.3 y 7.2) prohíbe prometer «seguro». Los candidatos 2 y 3 contradicen esa regla, y el encabezado del propio PRD («Tu baúl seguro en Solana») también debería revisarse.
- «Freno de mano» es una imagen cotidiana: control que **tú** activas, no un bloqueo que te imponen. Encaja con «Frenar».
- Es corto y se puede decir en voz alta en el pitch.

**Alternativa si se quiere conservar el «espérate un toque»:** *«Awanta. Espérate un toque: tu plata espera y tú decides.»* (sin «segura»). **[Requiere confirmación del equipo]**

**Frase de posicionamiento (sin cambios, PRD §6):** *«Tu app de pagos es para gastar; Awanta es para guardar: los retiros grandes esperan y tú decides si salen.»*

## 5. Lo que la marca NO hace
- No usa neón, degradados morados ni íconos de monedas o cohetes («cripto bro»).
- No usa escudos con check como promesa de seguridad. El escudo solo marca la **cuenta de rescate** como lugar, nunca como garantía.
- No usa signos de exclamación en estados de error.
- No muestra direcciones completas: solo nombre + últimos 4 caracteres.
