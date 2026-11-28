# 03 · Pasada de carga cognitiva

> Pedido del equipo: «recuerda la carga cognitiva: no en exceso, a menos que sea absolutamente necesario». Esta pasada quita, acorta y pliega. No cambia la identidad («Awantaaa», el comprobante) ni la honestidad.

## Criterios aplicados
1. **Una decisión por pantalla** (PRD §3, principio 2): un solo botón primario por paso. Las acciones secundarias van como enlace discreto.
2. **Un mensaje principal por sección.** Si dos frases decían lo mismo, quedó una.
3. **Divulgación progresiva.** Lo secundario va detrás de un toque con `<details>/<summary>` nativo (`src/components/mas.tsx`). Funciona con teclado (Enter o Espacio) y el lector anuncia «contraído/expandido». El resumen mide ≥ 44 px de alto.
4. **Frases cortas, una idea por frase. Sin jerga.**
5. **Máximo 3 a 4 opciones visibles por grupo.**
6. **Un foco por pantalla.** En la sección de Camila, el foco es «No fui yo, frenar».

## Antes / después (390 px)
Las palabras son las visibles: no cuentan el texto solo para lector, los `aria-hidden`, las «a» decorativas ni el contenido plegado. Los controles son los enlaces, botones, campos y resúmenes que se ven en pantalla, incluidas la barra superior y el chip. Medido con Playwright sobre el build de producción.

| Pantalla | Palabras antes | Palabras después | Δ | Controles antes | Controles después |
|---|---|---|---|---|---|
| **Landing (completa)** | 914 | 539 | −41 % | 17 | 18 |
| L · Hero + Pruébalo | 107 | 72 | −33 % | 8 | 8 |
| L · Camila (sábado) | 92 | 86 | −7 % | 1 | 1 |
| L · Lo que queda escrito | 227 | 155 | −32 % | 2 | 2 |
| L · Preguntas | 363 | 128 | −65 % | 0 | 1 |
| L · Cierre | 87 | 60 | −31 % | 2 | 2 |
| P1 Bienvenida | 94 | 72 | −23 % | 5 | 6 |
| O2 Conectar | 58 | 44 | −24 % | 4 | 4 |
| O2 Conectada (nombre) | 56 | 31 | −45 % | 4 | 4 |
| O3 Reglas | 102 | 81 | −21 % | 6 | 6 |
| O4 Rescate | 99 | 76 | −23 % | 9 | 9 |
| O5 Confianza | 59 | 48 | −19 % | 8 | 8 |
| O6 Alertas | 57 | 34 | −40 % | 5 | 4 |
| O7 Confirmar | 64 | 64 | 0 % | 3 | 3 |
| O7 Listo | 27 | 27 | 0 % | 3 | 3 |
| O8 Guardar | 38 | 38 | 0 % | 7 | 7 |
| P3 Panel | 155 | 125 | −19 % | 10 | 10 |
| P4 Retiro en espera | 70 | 56 | −20 % | 5 | 5 |
| P5 Poner todo a salvo | 80 | 72 | −10 % | 5 | 5 |
| Sacar (500 USDC, con espera) | 86 | 66 | −23 % | 8 | 7 |
| P6 Recibo (tras frenar) | 131 | 86 | −34 % | 6 | 6 |
| P7 Llevar a soles | 98 | 91 | −7 % | 5 | 4 |

Cuando sube un control (+1 en landing, Preguntas y P1), es un resumen «Ver más» que reemplaza un bloque abierto mucho más largo.

## Qué se plegó (sigue ahí, detrás de un toque)
- **Landing · Preguntas:** quedan 5 abiertas (¿se queda con mi plata?, ¿por qué esperar?, ¿urgente?, ¿me roban el celular?, ¿es dinero real?), con respuestas más cortas. Las otras 4 (rescate, persona de confianza, soles, costo) van en «Ver 4 preguntas más».
- **Landing · comprobante, «NO INCLUYE»:** quedan 3 visibles: lo que sale al instante puede perderse, sin alertas la espera no sirve, y no hay auditoría externa. Van plegadas «solo protege lo que está dentro del baúl», «no es banco ni exchange» y «ningún diseño reemplaza respaldo de banco o regulación», esta última tomada de PRD §9.
- **P1 · «Cómo funciona en 30 segundos»:** los 3 pasos repetían el subtítulo; ahora van plegados.

## Qué se quitó o acortó
- **Landing:** se oculta el botón deshabilitado «Ver prueba pública». La nota de simulación queda en una línea. Se quita la partida «Si algo huele mal → cuenta de rescate», que vive en la FAQ plegada y en la app. El lead del hero ya no repite «gastar / guardar», que sigue en el comprobante. «Crear mi baúl» pasa a enlace en el hero y en el cierre: hay un solo CTA primario, «Probar sin dinero». En «Pruébalo» se quita la línea de contexto y el chip queda en «Ejemplo». En el aviso de Modo práctica del cierre, 3 frases cortas reemplazan el párrafo y las 3 píldoras, que decían lo mismo.
- **Camila:** «No fui yo, frenar» pasa de 60 px a 80 px (móvil) y 100 px (escritorio), en Bricolage 800 con la mano. Tiene canto de botón físico y se hunde al tocarlo, sin bucles. El texto del diálogo baja de 52 a 42 px como máximo, para que el ladrillo sea el mayor peso de la sección.
- **O2:** queda un solo mensaje de confianza («Awanta nunca puede mover tu plata») y solo antes de conectar. **O3:** sale el cuerpo; el peor caso y la asimetría se quedan. **O5:** «Ahora no» pasa a enlace. **O6:** un solo botón primario a la vez: primero «Simular mensaje de prueba» (o «Abrir Telegram»), luego «Seguir». Ya no hay un «Seguir» deshabilitado al lado.
- **P3:** las filas de estado van sin subtítulos redundantes (la cuenta de rescate muestra …7Kq2 en el título) y el simulador ya no tiene párrafo. **P4:** sale la nota «Fui yo no lo acelera»; la respuesta tras tocar ya lo dice. **P5:** sale la línea duplicada de fecha bajo el nombre (la frase del PRD la tiene). **P6:** la prueba simulada queda en una línea; la nota del verificador solo aparece cuando hay prueba real. **Sacar:** «Sacar 30 USDC ahora» pasa a enlace bajo «Pedir retiro»; sale el enlace «Mi baúl», que ya está arriba. **P7:** sale el botón «Ver cómo sería»: el cálculo ya se ve en vivo y la advertencia de costos queda junto al tipo de cambio.

## Qué NO se tocó (honestidad)
- Banda superior y chips de **Modo práctica** en todas las pantallas, la línea «MODO PRÁCTICA · DINERO DE PRUEBA» en los recibos y «aquí la espera dura 60 s».
- **«Lo peor que puede pasar hoy»** sigue visible en la landing (el 30 gigante y el total del comprobante) y en P3.
- **Banda «VISTA PREVIA · No conectado a ningún exchange»** arriba y abajo de P7, y «(ejemplo)» en el tipo de cambio.
- Las 6 limitaciones de PRD §9 («lo que ningún diseño arregla») siguen en la landing: 3 visibles y 3 plegadas. Ninguna desaparece.
- La asimetría de reglas en O3 (texto del PRD), «Nadie puede cambiar este destino ahora» en P5 y «Simulado: no se abre Phantom» en O2.
- La interfaz `VaultClient` y la lógica mock no cambian.

## Logo
Se regeneraron `app/public/awanta-logo.svg`, `awanta-logo-mono.svg` y `awanta-symbol.svg`. El wordmark está en Bricolage Grotesque 800 (wdth 85, opsz 36, tracking −0.03em), convertido a contornos desde la misma fuente que carga `next/font`. Ya no depende de fuentes instaladas ni usa Fraunces. El símbolo va en tinta `#111413`.

## Decisiones abiertas para el equipo
1. **P3 sigue con 10 controles.** Lo siguiente sería plegar «Reiniciar Modo práctica» y el simulador en «Herramientas de práctica». No lo hicimos porque el simulador es el centro del demo.
2. **«Puedes sacar hoy 30» y «Lo peor que puede pasar hoy 30.00»** muestran el mismo número en P3. El PRD pide ambos. Se podría fusionar en una sola línea de comprobante.
3. **O4 tiene 9 controles** («Pegar» y «Usar una de ejemplo»). Este último es solo para práctica; se puede ocultar cuando haya red real.
4. Probar con 3 a 5 personas tipo Don Julio si «Ver 3 cosas más que no incluye» se abre lo suficiente. Si nadie lo abre, subir «solo protege lo que está dentro del baúl» a las visibles.
