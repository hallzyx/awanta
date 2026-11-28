# 05 · La app como app móvil: una tarea por pantalla, barra inferior

> Feedback del equipo: «veo todavía muchos elementos en una misma página para la app; ¿no se podría tener en diferentes páginas? Hacer el diseño de celu estilo mobile app con barra de menú bottom».
> La landing (`/`) no se toca. Todo esto vive bajo `/app/…`.
> Lo que no cambia: la palabra que se estira, la wincha, el recibo con sello FRENADO, el ladrillo solo para frenar, el ámbar de la espera, el azul pizarra solo para Modo práctica, el vocabulario del PRD (§2.4), los rótulos honestos («Modo práctica», «Vista previa», «Simulado»), «lo peor que puede pasar hoy» siempre visible, AA y objetivos táctiles de 44 px o más. La interfaz `VaultClient` y la lógica mock tampoco cambian.

## 1. El diagnóstico
El Panel (P3) hacía **siete trabajos en una sola pantalla**: saldo, «puedes sacar hoy», «lo peor que puede pasar hoy» (el mismo número dos veces), el aviso del retiro en espera, el estado de las alertas, la persona de confianza y la cuenta de rescate, tres acciones, «Poner todo a salvo», el simulador, los últimos movimientos y «Reiniciar». Eran 125 palabras y 10 controles en **1.77 pantallas** de alto a 390 px. Camila tenía que leerlo todo para encontrar lo único que importa en su peor minuto: el freno. Para Don Julio era una pared.

La regla de esta pasada: **cada pantalla tiene UNA tarea y UN foco**. Si una pantalla pide scroll largo, se divide o se pliega lo secundario.

## 2. Mapa de navegación

```
                      /app  P1 Bienvenida (cielo, sin barra)
                        │  Probar sin dinero          │  Crear mi baúl
                        ▼                              ▼
                        │                    /app/crear  O2 → O8 (flujo lineal, sin barra)
                        │                              │  Guardar → recibo
┌───────────────────────┴──────────────────────────────┴───────────────────────────────┐
│  BARRA INFERIOR (fija, 4 destinos)                                                   │
│  ┌──────────────┬──────────────────┬───────────────────┬────────────────────────┐    │
│  │ Inicio       │ Movimientos  (1) │ Seguridad         │ Más                    │    │
│  │ /app/inicio  │ /app/movimientos │ /app/seguridad    │ /app/mas               │    │
│  └──────┬───────┴────────┬─────────┴─────────┬─────────┴───────────┬────────────┘    │
│         │                │                   │                     ├─ /app/mas/ayuda   (Preguntas)     [con barra]
│         │                ├─ /app/recibo/[id] │                     ├─ /app/mas/limites (Qué puede/NO)  [con barra]
│         │                │   [con barra,     │                     └─ /app/soles  P7 (Vista previa)    [sin barra]
│         │                │    Movimientos    │
│         │                │    activa]        │
│         │                └─ /app/retiro?id ──┼──┐
│         ├─ /app/recibir  (pantalla completa) │  │
│         ├─ /app/sacar ──► /app/retiro?id=…   │  │   P4 Retiro en espera  [foco, sin barra]
│         │                      │  Frenar     │  │      └─ Sí, frenar ──► /app/recibo/[id]?tras=frenar
│         ├─ tarjeta de estado: Frenar (hoja) ─┼──┘
│         └─ «¿Algo huele mal?» ───────────────┴──────► /app/salvar  P5 Poner todo a salvo [foco, sin barra]
└──────────────────────────────────────────────────────────────────────────────────────┘
  Enlaces viejos: /app/panel ─307─► /app/inicio   ·   /app/retiro?vault=… (bot) y /app/recibo/[id] no cambian
```

| Ruta | Pantalla | Barra | Encabezado | La única tarea |
|---|---|---|---|---|
| `/app` | P1 Bienvenida | no | marca + chip | entrar (crear o probar) |
| `/app/crear` | O2–O8 | no | Atrás + chip + progreso fijo | seguir al siguiente paso |
| `/app/inicio` | **Inicio** | sí | marca «Mi baúl» + chip | ver cómo está tu baúl |
| `/app/movimientos` | **Movimientos** | sí (badge) | «Movimientos» + chip | ver qué pasó con tu plata |
| `/app/seguridad` | **Seguridad** | sí | «Seguridad» + chip | saber quién y qué te cuida |
| `/app/mas` | **Más** | sí | «Más» + chip | lo que no es del día a día |
| `/app/recibo/[id]` | P6 Recibo | sí (Movimientos activa) | ← Movimientos + chip | ver la prueba |
| `/app/mas/ayuda`, `/app/mas/limites` | Preguntas · Qué puede y qué NO | sí (Más activa) | ← Más + chip | leer una respuesta |
| `/app/recibir` | Recibir | no | ← Inicio + chip | guardar plata |
| `/app/sacar` | Sacar | no | ← Inicio + chip | sacar plata |
| `/app/soles` | P7 Llevar a soles | no | banda VISTA PREVIA + ← Más + chip | ver cómo llegar a soles |
| `/app/retiro?id=…` | P4 Retiro en espera | **no (foco)** | ← Volver + chip | frenar |
| `/app/salvar` | P5 Poner todo a salvo | **no (foco)** | ← Volver + chip | poner todo a salvo |

### Por qué estos 4 destinos
- **Inicio** responde «¿está bien mi plata?». Es lo que se abre todos los días y lo que abre el aviso de Telegram.
- **Movimientos** responde «¿qué pasó?». El recibo deja de estar a 5 filas del fondo del Panel y pasa a ser el detalle natural de cada movimiento. Lo que espera va arriba, en ámbar.
- **Seguridad** responde «¿quién me cuida?». Es el baúl por dentro: cuenta de rescate, persona de confianza, alertas y reglas, con «Poner todo a salvo» primero. Usamos «Seguridad» porque es la palabra del PRD («espera de seguridad»); no promete nada.
- **Más** guarda lo que no es del día a día: Llevar a soles (vista previa), preguntas, qué puede y qué NO puede hacer Awanta y el Modo práctica explicado con sus herramientas.
- **Recibir y Sacar** son acciones, no lugares. Por eso no son pestañas: son dos botones grandes en Inicio que abren su pantalla completa, sin barra, con volver.
- **P4 y P5 son pantallas de foco**, sin barra y con un solo botón principal. En el peor minuto no debe haber 4 salidas más en la parte de abajo.

## 3. Reglas de la barra y del encabezado
- **Barra inferior:** 4 destinos con ícono y etiqueta corta. Cada destino mide 64 × 96 px (≥ 56 px pedido). Es `<nav aria-label="Principal">` y el destino activo lleva `aria-current="page"`, una píldora calma detrás del ícono y la etiqueta en negrita. Respeta `env(safe-area-inset-bottom)`. El viewport de `/app` usa `viewport-fit=cover`, y la landing no cambia.
- **El aviso no se pierde al cambiar de pestaña:** mientras haya retiros en espera, el ícono de Movimientos lleva un **badge ámbar** con el número (tinta sobre `--espera-300`, 11.4:1). El lector de pantalla oye «Movimientos, 1 retiro en espera». Es ámbar porque significa espera; el ladrillo sigue siendo solo para frenar.
- **Encabezado mínimo:** en las pestañas va el título grande (Bricolage, 28 px, `<h1>`) y el chip Modo práctica. En las pantallas de tarea van volver y el chip; el `<h1>` grande queda en el contenido, para no decir «Sacar» dos veces.
- **Volver:** Recibir y Sacar vuelven a Inicio, el recibo a Movimientos, y Soles y las páginas de Más a Más. P4 y P5 se abren desde varios lugares (Inicio, Movimientos, Seguridad, el aviso de Telegram). Por eso dicen «Volver» y usan el historial; si se entró por un enlace directo, van a Inicio.
- **`replace` después de una acción:** Sacar → P4, P4 → recibo, Recibir → recibo y Probar → Inicio reemplazan la entrada del historial. Así «volver» nunca regresa a un formulario ya enviado ni a un retiro que ya no espera.

## 4. Tarjeta de estado de Inicio y «Poner todo a salvo»
Inicio tiene **una sola** tarjeta de estado:
- **Retiro en espera** (ámbar): monto, destino y «Sale en 56 s · 10:06 p. m.». Si lo pidió otra persona, lleva el rótulo «No lo pediste desde aquí» y `role="alert"`. Debajo va **«No fui yo, frenar»** (ladrillo), que abre la misma hoja de confirmación de P4 sin salir de Inicio. Tocar la fila abre P4 con la cuenta regresiva y las «a». Si hay varios, se muestra primero el que pidió otra persona y luego «Ver 1 retiro más en espera».
- **Todo tranquilo** (calma): «No hay retiros en espera. Si algo se mueve, te avisamos por Telegram.» y el enlace «¿Algo huele mal? Poner todo a salvo».
- **Ya puede salir** (calma): «Revisar y enviar» abre P4.

**«Poner todo a salvo» en 2 toques como máximo:** Inicio → Seguridad → Poner todo a salvo, verificado con Playwright. Cuando no hay nada esperando, también está a 1 toque desde la tarjeta «todo tranquilo». Cuando hay un retiro en espera, el primer botón es Frenar (PRD §3, principio 5: «Primero frenar, después rescatar»). Poner todo a salvo sigue a 1 toque dentro de P4 y en el recibo tras frenar.

**«Puedes sacar hoy» y «Lo peor que puede pasar hoy» se fusionan** (decisión abierta 2 de `03-carga-cognitiva.md`). Queda una sola línea de comprobante, «PUEDES SACAR HOY ··· 30.00 USDC», con doble raya. Debajo va la frase del PRD: «Si alguien entra a tu cuenta, arriesga como máx. 30 USDC. Lo demás espera.» El número ahora es lo que **queda** hoy, no el límite. Eso es más exacto: si ya sacaste 30, lo peor que puede pasar hoy es 0.

## 5. Movimiento
| Qué | Token | Cómo |
|---|---|---|
| Cambio de pestaña | `--mov-instante` 160 ms, `--curva-instante` | fundido |
| Entrar a una pantalla de tarea o detalle | 160 ms | entra 24 px desde la derecha + fundido |
| Volver | 160 ms | entra 24 px desde la izquierda + fundido |
| Píldora de la pestaña activa | 160 ms | cambio de fondo |
| Tarjeta de estado espera → calma | `--mov-calma` 600 ms | cambio de color, una vez |
| Hoja de confirmación | (existente) | sube desde el borde inferior del teléfono |

No hay bucles nuevos. El único ambiental de la app sigue siendo «Respira» en P5. Con `prefers-reduced-motion: reduce`, Playwright cuenta **0 animaciones** al cambiar de pestaña y todo queda estático.

**Estado de pestaña persistente:** cada pantalla recuerda su posición de scroll por ruta mientras dura la sesión. Si vas de Más → Qué puede a Inicio y vuelves, la lista está donde la dejaste. El estado del baúl vive en `VaultProvider`, que envuelve todas las rutas de `/app`, así que no se recarga al cambiar de pestaña.

## 6. Escritorio: un teléfono, no una web estirada
A partir de 640 px, la app se muestra como un teléfono centrado de **430 px** de ancho y hasta 880 px de alto, con marco noche de 10 px y radio de 44 px, sobre el fondo «panza de burro» de la marca. Dentro del teléfono la barra y el encabezado se comportan igual que en el celular. Las hojas (`<dialog>`) salen desde el borde inferior del teléfono, no de la ventana. Ver `m-*-1440.png`.

## 7. Antes / después (390 px)
Medido con Playwright sobre el build de producción (`measure.cjs`, mismo criterio que `03-carga-cognitiva.md`). Las **palabras** son las visibles: sin `aria-hidden`, sin `sr-only` y sin lo plegado. Los **controles** son enlaces, botones, campos y resúmenes visibles. Ambos incluyen el encabezado, el chip y, en las pestañas, la barra (4 controles y 4 palabras). Entre paréntesis va el número sin la barra. **Alto** está en pantallas de 844 px (1.00 = no hay scroll).

| Pantalla | Antes: palabras / controles / alto | Después: palabras / controles / alto | Δ palabras |
|---|---|---|---|
| **P3 Panel → Inicio** (retiro en espera) | 125 / 10 / **1.77** | **57** (53) / 9 (5) / **1.00** | **−54 %** |
| P3 Panel → Inicio (todo tranquilo) | 123 / 10 / 1.74 | **60** (56) / 8 (4) / 1.00 | −51 % |
| ↳ Movimientos (antes, 2 filas al fondo del Panel) | — | 32 (28) / 7 (3) / 1.00 | nueva |
| ↳ Seguridad (antes, 3 filas de estado + botón) | — | 85 (81) / 6 (2) / 1.01 | nueva |
| ↳ Más (antes, Soles + simulador + Reiniciar) | — | 71 (67) / 10 (6) / 1.00 | nueva |
| ↳ Más · Preguntas (antes, enlace a la landing) | — | 38 (34) / 12 (8) / 1.00 | nueva |
| ↳ Más · Qué puede y qué NO (antes, enlace a la landing) | — | 103 (99) / 7 (3) / 1.03 | nueva |
| Recibir (hoja → pantalla) | 68 / 4 / hoja sobre 1.77 | 47 / 5 / 1.00 | −31 % |
| Sacar (500 USDC, con espera) | 66 / 7 / 1.00 | 65 / 7 / 1.00 | −2 % |
| P4 Retiro en espera | 52 / 5 / 1.00 | 51 / 5 / 1.00 | = |
| P5 Poner todo a salvo | 72 / 5 / 1.15 | 71 / 5 / 1.11 | = |
| P6 Recibo (tras frenar) | 86 / 6 / 1.38 | 85 (81) / 9 (5) / 1.36 | = |
| P7 Llevar a soles | 91 / 4 / 1.00 | 90 / 4 / 1.00 | = |
| P1 Bienvenida | 72 / 6 / 1.04 | 72 / 6 / 1.03 | = |

**Lectura:** lo que antes era una pantalla de 125 palabras con scroll ahora son 5 pantallas. Ninguna pasa de 1.03 de alto salvo el recibo, que es un comprobante largo a propósito, y P5, con 1.11. Inicio tiene **la mitad de palabras** y **5 controles de contenido** (antes 10). Las pantallas de foco (P4, P5, Sacar) no suben ni una palabra. Sin contar la barra, **ninguna pantalla nueva pasa de 6 controles de contenido** salvo Preguntas (8: cada pregunta es un plegable). Recibir sube 1 control porque la dirección del baúl va plegada en «Recibir desde otra cuenta».

**Verificado con Playwright (390 px):** 0 px de desborde horizontal en las 13 pantallas, 0 controles de menos de 44 px, `aria-current` correcto, orden de tabulación encabezado → contenido → barra, `/app/panel` → 307 → `/app/inicio`, `/app/retiro?vault=…` abre P4, `/app/recibo/[id]?ver=publico` sin barra ni acciones y 0 errores de consola.

**Contraste (AA) de los pares nuevos:** etiqueta inactiva `tinta-600` sobre `recibo-bg` 7.9:1 · activa `calma-700` 7.6:1 · badge `tinta-900` sobre `espera-300` 11.4:1 · enlace «Poner todo a salvo» `frenar-700` sobre `calma-50` 7.5:1 · hora de salida `espera-txt` sobre `espera-100` 6.9:1.

## 8. Qué se movió (nada desapareció)
| Estaba en el Panel | Ahora |
|---|---|
| Saldo, «Puedes sacar hoy» | Inicio |
| «Lo peor que puede pasar hoy» | Inicio, fusionado con «Puedes sacar hoy» (§4) |
| «Lo grande espera 24 h» + wincha | Seguridad → Reglas (con la asimetría del PRD §8.2 debajo) |
| Aviso de retiro pedido por otra persona | Inicio (tarjeta de estado, `role="alert"`) + badge en Movimientos |
| Lista de retiros en espera | Movimientos → En espera (y la tarjeta de estado en Inicio) |
| Alertas, persona de confianza, cuenta de rescate | Seguridad |
| Recibir (hoja) | `/app/recibir`, pantalla completa |
| Sacar | `/app/sacar` (sin cambios de contenido; vuelve a Inicio) |
| Llevar a soles | Más (con la píldora «Vista previa») |
| Poner todo a salvo | Seguridad (primero, grande) · Inicio «todo tranquilo» · P4 · recibo tras frenar |
| Simulador «retiro que no hiciste» | Más → Herramientas de práctica. Al simular, te lleva a Inicio: ves el aviso como si llegara de verdad |
| Últimos movimientos (5) | Movimientos (todos, con su recibo) |
| Reiniciar Modo práctica | Más → Herramientas de práctica |
| «Qué puede y qué NO puede hacer Awanta» (enlace a la landing) | Más → pantalla propia dentro de la app: 3 sí y 4 no visibles («Nunca mueve tu plata» primero) + 3 plegadas |

## 9. Implementación
- `src/components/app-shell.tsx`: `AppShell` (marco, transición por ruta, barra), `BottomNav` (4 destinos, `aria-current`, badge), `useBaul()` (sin baúl → P1) y `useShell()` (si hay historial para «Volver»).
- `src/components/ui.tsx`: `TopBar` (marca o volver + título + chip) y `Screen`, que ahora es el contenedor que se desplaza y recuerda el scroll por ruta. También `scrollPantallaArriba()` para el onboarding.
- `src/components/frenar.tsx`: `FrenarSheet`, la hoja «¿Frenar este retiro?» que comparten P4 e Inicio.
- Rutas nuevas: `inicio`, `movimientos`, `seguridad`, `mas`, `mas/ayuda`, `mas/limites` y `recibir`. Se borró `panel/page.tsx` y `next.config.ts` redirige `/app/panel` → `/app/inicio` (307, conserva la query).
- `src/app/globals.css`, sección «v4 · App móvil»: `.app-marco`, `.app-telefono`, `.app-header`, `.app-scroll`, `.app-nav*`, `.pantalla[data-mov]`, `.estado` y el marco de escritorio.
- `src/copy/es-PE.ts`: bloques `nav`, `inicio`, `movs`, `seg`, `mas`, `limites` y `ayuda`. Preguntas y limitaciones reutilizan `copy/landing.ts`: un solo lugar para revisar el vocabulario.
- Capturas: `scripts/screenshots.cjs` recorre el flujo completo y guarda `docs-screenshots/m-*.png` (390 px a 2x y 1440 px).

## 10. Decisiones para el equipo
1. **El simulador vive en Más.** Inicio queda limpio para el día a día. Para el pitch, el recorrido es Más → «Simular un retiro que no hiciste» → la app salta a Inicio con el aviso ámbar y el badge → «No fui yo, frenar» → recibo con sello. Son 3 toques más que antes. La alternativa es un acceso de práctica en Inicio solo cuando el baúl está «todo tranquilo».
2. **Llevar a soles sale de la fila de acciones** (PRD §8.3 lo pone junto a Recibir/Sacar). Es una vista previa, no una acción real. Dejarla al nivel de Recibir/Sacar promete más de lo que hace. Si se quiere de vuelta en Inicio, iría como tercer botón con la píldora «Vista previa».
3. **«Poner todo a salvo» no está en Inicio mientras hay un retiro en espera:** primero frenar (principio 5). Está a 1 toque en P4 y a 2 desde Inicio vía Seguridad. Probar con 3 a 5 personas si alguien lo busca en Inicio en ese momento.
4. **Las filas de Seguridad solo informan.** El mock no permite cambiar reglas. Con el programa real, cada fila abre su cambio, con espera si lo hace más flojo (PRD §12) y al instante si lo hace más estricto.
5. **El recibo muestra la barra** (Movimientos activa). Después de frenar, la persona ve dónde vive su prueba. El recibo público (`?ver=publico`) no la muestra.
6. **«Volver» en P4 y P5 usa el historial;** en el resto, el destino padre (Inicio, Movimientos, Más). Si confunde, todo puede pasar a destino padre.
7. **Modo simple (Don Julio, H6):** las etiquetas de la barra miden 13 px. En Modo simple deben subir a 16 px o más y la barra a 72 px de alto. No se hizo en esta pasada.
8. **Iconos de la barra:** casa, lista, escudo y tres puntos (lineales, del set propio). Si «Seguridad» con escudo se lee como «seguro» (promesa), la alternativa es «Mi baúl» con el símbolo del baúl.
