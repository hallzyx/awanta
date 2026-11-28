# 04 · Pantallas: onboarding, P1–P7 y flujo «Sacar»

Convenciones:
- Ancho de diseño: **390 px** móvil (gutter 16 px). En escritorio, columna centrada de 480 px sobre fondo arena.
- `[Botón]` = primario · `[[Botón]]` = Frenar · `(Botón)` = secundario · `_enlace_` = terciario.
- Datos de ejemplo: Camila, preset Equilibrado, 2,480 USDC, cuenta de rescate «Mi Binance» (…7Kq2), persona de confianza «Rosa» (…9Lm1). Hoy es sáb 28 nov.
- **Modo práctica:** toda pantalla muestra el chip arriba a la derecha y la espera dura 60 s.
- Todos los textos están en `06-copy-deck.md` con su clave.

---

## Onboarding (objetivo < 3 min)

**Emoción general:** ir de «¿esto es para mí?» a «ya entendí y yo mantengo el control». Una pregunta por paso, barra de progreso con **6 pasos visibles** (Conectar · Reglas · Rescate · Confianza · Alertas · Confirmar). Bienvenida y depósito quedan fuera del contador, para que no parezca largo. Siempre hay «← Atrás» y nada se pierde al retroceder.

### O1 · Bienvenida + «Cómo funciona en 30 s» (≈20 s)
Ver **P1**. «Crear mi baúl» lleva a O2.

### O2 · Conectar tu app de pagos (≈30 s)
- **Objetivo:** conectar Phantom sin asustar.
- **Emoción:** «no le estoy entregando mi plata a nadie».
```
← Atrás                      ● Modo práctica
Paso 1 de 6  ▓░░░░░

Conecta tu app de pagos
Tu app de pagos (por ejemplo, Phantom) es para
gastar. Awanta solo te pedirá confirmar lo que
tú hagas.

 ┌─────────────────────────────┐
 │ ✓ Awanta nunca puede mover  │
 │   tu plata.                 │
 │ ✓ Puedes desconectarte      │
 │   cuando quieras.           │
 └─────────────────────────────┘

[ Conectar Phantom ]
_¿No tienes Phantom? Así se instala_
```
- **Estados:** cargando «Esperando que confirmes en Phantom…» (con ilustración de la ventana de Phantom) · rechazado «No pasa nada. Cuando quieras, vuelve a intentarlo.» (botón vuelve a habilitarse) · sin extensión: muestra el enlace de instalación como primario · **red equivocada** «Tu app de pagos está en otra red. Cambia a Devnet en Phantom para usar el Modo práctica.» (con 3 pasos ilustrados) · éxito: chip calma «Conectada · …3fA9» y pasa solo al siguiente paso en 600 ms.
- **Animación:** el check aparece con `pop`.

### O3 · Elige tus reglas (preset) (≈15 s)
- **Emoción:** «elegí algo que tiene sentido para mí», sin cálculos.
```
Paso 2 de 6  ▓▓░░░░
¿Cuánto puede salir al instante?
Lo grande espera. Así, si alguien entra a tu
cuenta, no puede llevarse todo de golpe.

(○) Tranquilo     hasta 100 USDC/día · espera 12 h
(●) Equilibrado   hasta 30 USDC/día · espera 24 h  [Recomendado]
(○) Estricto      hasta 10 USDC/día · espera 72 h

ⓘ Cambiar estas reglas para hacerlas más flojas
  también espera. Así nadie puede subir tu límite
  a escondidas.

[ Seguir ]
```
- Al elegir, una línea dinámica bajo las tarjetas: «Con Equilibrado, si alguien entra a tu cuenta, arriesga como máx. **30 USDC** al día.» El peor caso es visible desde el primer minuto (principio 1).
- Modo práctica: «En Modo práctica la espera dura 60 s para que lo veas funcionar.»

### O4 · Cuenta de rescate (≈60 s) · el paso más difícil
- **Objetivo:** elegir un destino de emergencia que **no** esté en el mismo celular y ponerle nombre.
- **Emoción a evitar:** vergüenza de no saber qué es «una dirección». **Emoción buscada:** «ya sé a dónde iría mi plata».
```
Paso 3 de 6  ▓▓▓░░░
¿A dónde va tu plata si algo sale mal?
Elige una cuenta que NO esté en este celular.
Por ejemplo, tu cuenta de Binance o la de un
familiar de confianza.

Nombre de la cuenta *
[ Mi Binance                      ]
Dirección de la cuenta *
[ 9xQe…7Kq2                 ][QR] (Pegar)
✓ Formato válido · termina en …7Kq2

☐ Esta cuenta no está en este celular

ⓘ Cuando crees tu baúl, este destino queda fijo.
  Cambiarlo también espera.

_¿Dónde encuentro la dirección de mi Binance?_
[ Seguir ]
```
- La ayuda «¿Dónde encuentro…?» abre una hoja con 3 pasos genéricos («En tu exchange, busca "Depositar" → elige USDC → red Solana → copia la dirección»). **[Por verificar** los pasos exactos de cada exchange y que acepten USDC en Solana**]**.
- **Estados de error (tono de calma):**
  - formato inválido: «Esa dirección no parece de Solana. Revisa que la copiaste completa.»
  - misma cuenta que la conectada: «Esta es la misma cuenta que usas para gastar. Si te roban el celular, también la tendrían. Elige otra.»
  - sin nombre: «Ponle un nombre que reconozcas, como "Mi Binance".»
- **Animación:** al validar, los últimos 4 caracteres «…7Kq2» se resaltan 1 s en calma-100. Es la marca que la persona va a reconocer después.

### O5 · Persona de confianza (opcional) (≈20 s)
```
Paso 4 de 6  ▓▓▓▓░░
¿Alguien más puede frenar por ti?  (Opcional)
Tu persona de confianza recibe los avisos y
puede frenar un retiro o poner todo a salvo.
Nunca puede sacar plata ni cambiar tus reglas.

Nombre      [ Rosa                    ]
Dirección   [ …9Lm1              ][QR]

[ Agregar a Rosa ]
( Ahora no )
```
- «Ahora no» es un secundario de igual tamaño: no se castiga saltarlo. En el panel queda un recordatorio suave.

### O6 · Activa tus alertas (≈30 s)
- **Objetivo:** al menos un canal activo. Sin aviso, la espera no sirve (principio 6).
```
Paso 5 de 6  ▓▓▓▓▓░
Te avisamos si algo se mueve
Si alguien pide sacar plata grande, te llega un
mensaje con la hora exacta y un botón para
frenarlo.

1. Abre nuestro bot en Telegram
   [ Abrir Telegram ]
2. Toca «Iniciar». Te mandaremos un mensaje
   de prueba.

  ⏳ Esperando tu mensaje de prueba…
```
- **Éxito:** «✓ ¡Te llegó! Así se verán tus avisos.», con la vista previa del mensaje de prueba.
- **Error / no llega en 60 s:** «Todavía no nos llega. Revisa que tocaste "Iniciar" en el bot. (Reintentar)». Después de 2 intentos aparece el plan B: «Seguir con avisos en pantalla» y una nota honesta: «Solo te avisaremos cuando abras Awanta. Te recomendamos activar Telegram después.» **[Requiere confirmación del equipo:** el PRD dice «no se deja crear el baúl sin al menos un canal activo»; proponemos aceptar «avisos en pantalla» solo en Modo práctica**]**.

### O7 · Confirma y crea tu baúl (≈15 s)
- **Emoción:** «sé exactamente lo que estoy aceptando».
```
Paso 6 de 6  ▓▓▓▓▓▓
Revisa tu baúl
 Sale al instante     hasta 30 USDC por día
 Lo grande espera     24 h
 Cuenta de rescate    Mi Binance (…7Kq2)
 Persona de confianza Rosa (…9Lm1)
 Alertas              Telegram ✓

Nadie, ni nosotros, puede mover tu plata sin
pasar por estas reglas.

[ Crear mi baúl ]
Costo de la operación: menos de 1 centavo.
```
- **Cargando:** «Confirma en tu app de pagos…» → «Creando tu baúl…» (el baúl se dibuja y la tapa se cierra, 600 ms).
- **Error:** «No se pudo crear tu baúl. Tu plata no se movió. (Reintentar)». En un detalle plegable va el mensaje técnico para soporte.
- **Éxito:** pantalla «Listo, tu baúl está creado.» con el check y [Guardar plata en mi baúl].

### O8 · Guarda plata en tu baúl (≈20 s)
```
¿Cuánto quieres guardar?
Tienes 2,680 USDC en tu app de pagos.

[      2,000      ] USDC
 (500) (1,000) (2,000) (Todo menos 200)

Te quedan 680 USDC para gastar.
[ Guardar en mi baúl ]
```
- El chip «Todo menos 200» refleja la conducta de Camila (deja ~200 para gastar).
- **Éxito:** recibo «Guardado en tu baúl» → panel (P3).

---

## P1 · Bienvenida

- **Objetivo:** entender el producto en 5 s y dar una salida sin riesgo.
- **Emoción buscada:** curiosidad tranquila: «esto es para gente como yo».
- **Jerarquía:** 1) titular · 2) subtítulo · 3) tres pasos · 4) botones · 5) pie de confianza.
```
awanta                         ● Modo práctica
          ╭────────╮
          │ [baúl] │   (halo calma)
          ╰────────╯
Tu app de pagos es para gastar.
Awanta es para guardar.
Los retiros grandes esperan. Si no fuiste tú,
los frenas.

① Guardas tus dólares digitales (USDC) en tu baúl.
② Lo pequeño sale al instante. Lo grande espera.
③ ¿No fuiste tú? Lo frenas, o pones todo a salvo.

[ Crear mi baúl ]
( Probar sin dinero )

Código abierto · Awanta nunca puede mover tu plata.
_Qué puede y qué NO puede hacer Awanta_
```
- **Animación «Cómo funciona en 30 s»** (H5, recortable): los 3 pasos entran uno por uno (`rise`, 320 ms, 150 ms de diferencia). En el paso 2, el reloj del símbolo gira 180° una vez.
- **Estados:** si ya tiene baúl (la app de pagos ya estuvo conectada), muestra «Entrar a mi baúl» como primario.
- «Probar sin dinero» entra a un baúl de práctica precargado, sin conectar nada. **[Requiere confirmación:** ¿demo local simulado o devnet con una cuenta temporal?**]**

## P2 · Crear baúl (vista resumida)
Es el onboarding O3–O7 en una sola pantalla con scroll para escritorio o para quien ya conoce. En móvil se usa el paso a paso. Texto clave: *«¿A dónde va tu plata si algo sale mal? Elige una cuenta que NO esté en este celular.»* Recortable: si falta tiempo, **solo** se hace el paso a paso.

## P3 · Panel del baúl

- **Objetivo:** saber en 2 s cuánto tengo, cuánto puede salir hoy y que todo está en orden.
- **Emoción buscada:** tranquilidad y control: «mi peor caso es chiquito».
- **Jerarquía:** 1) saldo · 2) puedes sacar hoy / espera · 3) peor caso · 4) retiros en espera (si hay) · 5) estado (alertas, confianza, rescate) · 6) acciones · 7) Poner todo a salvo.
```
[■] Mi baúl                    ● Modo práctica
En tu baúl
2,480.00 USDC
dólares digitales · Preset Equilibrado

┌ Puedes sacar hoy ┐ ┌ Lo grande espera ┐
│ 30 USDC          │ │ 24 h             │
└──────────────────┘ └──────────────────┘
🔒 Si alguien entra a tu cuenta, arriesga como
   máx. 30 USDC hoy. Lo demás espera y lo
   puedes frenar.

⏳ 1,500 USDC en espera · Sale en 23 h 41 min  Ver›

✓ Alertas activas · Te avisamos por Telegram
👤 Persona de confianza: Rosa · solo puede frenar, nunca sacar
🛡 Cuenta de rescate: Mi Binance · …7Kq2 · fija desde el 27 nov

[↓ Recibir] [↑ Sacar] [⇄ Llevar a soles · Vista previa]
[[ Poner todo a salvo ]]  (suave)
```
- (Los «íconos» del ASCII son SVG lineales; en la UI no hay emojis.)
- **Estados:**
  - **vacío (baúl sin plata):** el saldo muestra «0 USDC» y la tarjeta dice «Tu baúl está listo. Guarda tu primera plata para empezar.» [Guardar plata].
  - **cargando:** esqueletos con la forma del saldo. Nunca «0» mientras carga (un 0 falso asusta).
  - **error de red:** banda info «No pudimos actualizar tu saldo. Lo que ves es de las 6:02 p. m. (Reintentar)».
  - **límite del día usado:** «Hoy ya sacaste tus 30 USDC. Mañana a las 6:00 p. m. vuelves a tener 30. Lo que saques ahora espera 24 h.»
  - **alertas desactivadas:** la fila de alertas pasa a ámbar: «Sin alertas, la espera no te sirve. (Activar)».
  - **cambio de reglas pendiente:** tarjeta ámbar «Se pidió subir tu límite a 100 USDC. Se aplica el lun 30 nov, 6:00 p. m. [[Frenar cambio]]».
- **Animación:** el saldo cuenta hacia arriba (400 ms) solo cuando cambia, no en cada carga.

## P4 · Retiro en espera ★

- **Objetivo:** que la persona sepa **qué** se pidió, **a dónde**, **cuándo sale** y que pueda frenarlo en un toque.
- **Contexto emocional:** llega desde la alerta de Telegram, a veces de noche y con el corazón acelerado («¿me robaron?»). O llega tranquila porque fue ella.
- **Emoción buscada:** «hay tiempo; lo tengo bajo control».
- **Jerarquía:** 1) monto + destino con nombre · 2) cuánto falta + hora exacta · 3) «tu plata sigue en tu baúl» · 4) **No fui yo, frenar** · 5) Fui yo.
```
← Mi baúl                      ● Modo práctica
               ( ⏳ )
          [Retiro en espera]
            1,500 USDC
        a Mi Binance (…7Kq2)
┌────────────────────────────────┐
│            Sale en             │
│         23 h 41 min            │
│ ▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░  │
│   Domingo 29 nov, 6:00 p. m.   │
└────────────────────────────────┘
🔒 Mientras espera, tu plata sigue en tu baúl.
   Puedes frenarlo cuando quieras.

[[ No fui yo, frenar ]]
(  Fui yo, todo bien  )
«Fui yo» no lo acelera: saldrá a la hora indicada.
Modo práctica: aquí la espera dura 60 s.
_¿Algo más raro? Poner todo a salvo_
```
**Decisiones de empatía**
- El **destino con nombre** va antes que la hora: lo primero que la persona necesita para reconocer si fue ella es «¿a dónde?».
- El rojo apagado está **solo** en el botón. Ni el título, ni el monto, ni el fondo son rojos: la pantalla dice «hay tiempo», y el botón dice «tú decides».
- «Frenar» es la acción principal **aunque la mayoría de las veces sí fue ella** (principio 5: primero frenar). Frenar es inofensivo: la plata se queda en el baúl. Lo decimos en la confirmación.
- «Fui yo, todo bien» **no** acelera nada (no se pueden saltar las reglas). Solo marca la alerta como vista y deja de recordar. Lo explicamos debajo para no generar falsas expectativas.

**Flujo de «No fui yo, frenar»**
1. Toque → hoja de confirmación ligera (no hold; frenar debe ser rápido): «¿Frenar este retiro? Los 1,500 USDC se quedan en tu baúl.» [[Sí, frenar]] (Volver).
2. Cargando: «Frenando…» + «Confirma en tu app de pagos».
3. Éxito → **P6 Recibo «Retiro frenado»**. Debajo: «Si no fuiste tú, alguien podría tener acceso a tu app de pagos. ¿Quieres poner todo a salvo?» _Poner todo a salvo_ (sin presión).
- **Si frena la persona de confianza:** recibo «Rosa frenó este retiro».

**Estados**
| Estado | Qué ve |
|---|---|
| Cargando | Esqueleto del monto y del contador; los botones visibles pero en loading (frenar debe estar disponible lo antes posible) |
| Error al frenar | Banda info: «No se pudo frenar todavía. Tu plata sigue en tu baúl y faltan 23 h 41 min. (Intentar de nuevo)». Siempre recordamos que **hay tiempo** |
| Error de red (sin conexión) | «Estás sin conexión. Mientras tanto, el retiro sigue esperando: no sale antes de las 6:00 p. m. del domingo.» |
| Tiempo cumplido | Chip calma «Ya puede salir» + [Enviar ahora] (cualquiera puede ejecutarlo; el destino ya está fijado) |
| Ya frenado | Chip «Frenado ✓ por ti · 6:19 p. m.» + _Ver recibo_ |
| Ya enviado | Chip «Enviado ✓» + _Ver recibo_ |
| Varios retiros en espera | Lista de tarjetas, cada una con su [[Frenar]], ordenadas por la que sale primero |

**Animación:** el reloj de arena hace un giro de 180° cada 6 s (suave, sin bucle frenético) y la barra avanza. Con movimiento reducido no se anima nada.

## P5 · Poner todo a salvo ★

- **Objetivo:** mover todo a la cuenta de rescate **solo si de verdad se quiere**, sin error y sin pánico.
- **Contexto emocional:** miedo alto («me robaron el celular», «firmé algo raro»). Manos temblorosas, pensamiento en túnel.
- **Emoción buscada:** respirar, entender que el destino es **suyo y fijo**, y sentir alivio al final.
- **Jerarquía:** 1) «Respira» · 2) **opción menor primero: frenar un retiro** · 3) destino fijo con nombre y fecha · 4) mantener presionado 3 s.
```
← Mi baúl                      ● Modo práctica
               ( ◯ )   ← círculo que respira (4 s)
    Respira. Tu plata sigue siendo tuya.

┌─────────────────────────────────────┐
│ ¿Solo quieres frenar un retiro?     │
│ 1,500 USDC a Mi Binance · sale en   │
│ 23 h 41 min                         │
│ [[ Frenar este retiro ]]  (suave)   │
└─────────────────────────────────────┘
──────── o, si algo huele mal ────────
┌─────────────────────────────────────┐
│ (MB) Mi Binance (…7Kq2)             │
│      Tu cuenta de rescate · 27 nov  │
│ Todo irá a «Mi Binance» (…7Kq2), la │
│ cuenta que elegiste el 27 nov.      │
│ Nadie puede cambiar este destino    │
│ ahora.                              │
│ 🔒 Se moverán 2,480 USDC            │
└─────────────────────────────────────┘
[[ Poner todo a salvo                 ]]
[[ mantén presionado 3 s              ]]
Si sueltas antes, no pasa nada.
```
**Decisiones de empatía**
- **Primero la opción menor** (principio 5). Muchas veces basta con frenar.
- Si **no hay retiros en espera**, la tarjeta de frenar no aparece y la del destino sube.
- **Mantener presionado 3 s** (no doble confirmación): con miedo, un diálogo de «¿Estás seguro?» se acepta sin leer. Mantener presionado obliga a 3 s de atención física y deja leer el destino. El relleno avanza, la etiqueta cuenta 3-2-1 y, si suelta antes, «Soltaste antes. No se movió nada.»
- Destino con **nombre, últimos 4 y fecha de registro**: «la elegiste tú, hace tiempo; nadie la cambió hoy».
- No usamos la palabra «pánico» ni «emergencia» en la UI.
- Si lo activa un atacante, es inofensivo: el destino es fijo y de la dueña (invariante 5). Se explica en el enlace _¿Y si lo toca otra persona?_ → «Igual todo iría a tu cuenta de rescate. Nadie puede cambiar ese destino de golpe.»

**Estados**
| Estado | Qué ve |
|---|---|
| Manteniendo | Relleno frenar-700 de izquierda a derecha (3 s, lineal) · «Sigue presionando… 2» |
| Soltó antes | Vuelve en 200 ms · «Soltaste antes. No se movió nada.» |
| Confirmando | «Confirma en tu app de pagos…» (si quien lo activa es la persona de confianza: «Rosa está poniendo todo a salvo…») |
| Enviando | «Poniendo todo a salvo…» + el baúl se cierra y una flecha suave va hacia el avatar «MB» |
| **Éxito** | Check calma (pop 600 ms) · «Listo. 2,480 USDC llegaron a Mi Binance.» · «Tu plata sigue siendo tuya: solo cambió de lugar.» · [Ver recibo] · _Qué hacer ahora_ (3 consejos: cambiar la contraseña de tu app de pagos, revisar los enlaces que confirmaste, crear un baúl nuevo cuando estés listo) |
| Error | Info sobre espera-100: «Todavía no se movió. Tu plata sigue en tu baúl y los retiros siguen esperando. (Intentar de nuevo)». Si el error es por falta de saldo para el costo: «Tu app de pagos necesita un poquito de SOL para el costo de la operación (menos de 1 centavo).» |
| Baúl vacío | «Tu baúl no tiene plata ahora. No hay nada que poner a salvo.» |

**Animación:** el círculo «Respira» se expande y contrae (4 s: 2 s inhala, 2 s exhala) en scale 0.82 a 1. Es la única animación en bucle de la app, porque ayuda a regular el ritmo. Con movimiento reducido queda quieto.

## P6 · Recibo
- **Objetivo:** prueba inmediata, entendible y compartible.
- **Emoción:** alivio y cierre: «pasó, y tengo cómo demostrarlo».
- Ver componente en `03-components.md §7`. Título según el caso: «Retiro frenado» / «Enviado» / «Guardado en tu baúl» / «Todo a salvo» / «Regla cambiada».
- Microcopy del enlace: *«Esto queda en un registro público que nadie puede borrar. Se ve técnico; no tienes que entenderlo, es tu prueba.»*
- **Estados:** cargando (esqueleto «Preparando tu recibo…») · error («Tu movimiento sí quedó registrado, pero no pudimos armar el recibo. (Reintentar)») · vista pública sin app (misma tarjeta, sin botones de acción, con el pie «Recibo de Awanta · Modo práctica»).
- **Animación:** check `pop` y el cuerpo del recibo entra con `rise`.

## P7 · Llevar a soles (vista previa)
- **Objetivo:** mostrar la ruta real sin mentir.
- **Emoción:** «hay camino a soles, y me lo dicen claro».
```
▌● VISTA PREVIA · No conectado a ningún exchange ▐  (fija)
← Mi baúl
Llevar a soles
Awanta no cambia dinero. Manda tus dólares
digitales a tu cuenta de exchange y ahí los
vendes por soles.

① Sacas de tu baúl a «Mi Binance»
   Si es más de 30 USDC, espera 24 h.
   Nadie te apura.
② En tu exchange, vendes por soles
③ Recibes en tu banco, Yape o Plin

¿Cuánto quieres llevar?
[ 500 ] USDC  ≈ S/ 1,750 (ejemplo)
1 USDC ≈ S/ 3.50 (ejemplo). No es un precio real.

( Ver cómo sería )   ← no ejecuta nada
▌VISTA PREVIA · No conectado a ningún exchange▐  (pie)
```
- El tipo de cambio (S/ 3.50, valor redondo e ilustrativo, **no** un dato de mercado) se muestra con «ejemplo» pegado al número.
- Ningún botón primario: todo es informativo. El único movimiento real es el paso ①, que lleva al flujo «Sacar».

## Flujo «Sacar» (parte de H3)
```
¿Cuánto quieres sacar?
[    20    ] USDC
Hoy puedes sacar al instante hasta 30 USDC.

→ Si monto ≤ disponible hoy:
  «Sale al instante a tu app de pagos (…3fA9).»
  [ Sacar 20 USDC ]  → recibo «Enviado»

→ Si monto > disponible hoy:
  ¿A dónde?  (●) Mi Binance (…7Kq2)  (○) Otra cuenta
  ⏳ «Este retiro espera 24 h. Sale el domingo 29 nov, 6:00 p. m.
     Mientras espera, puedes frenarlo.»
  [ Pedir retiro ]  → P4
```
- El cambio de «instantáneo» a «con espera» se anuncia **antes** de confirmar, con la hora exacta. Así la espera nunca es una sorpresa (riesgo de abandono de Camila).
- Si el monto supera lo disponible hoy, se ofrece la división: «¿Prefieres sacar 30 ahora y pedir el resto?» **[Requiere confirmación del equipo]**
- Nota de alivio para lo urgente: «¿Lo necesitas ya? Lo que tienes en tu app de pagos sigue disponible para gastar.»
- **Otra cuenta:** campo con nombre obligatorio, igual que la cuenta de rescate.

## Modo simple (H6): diferencias de pantalla
- P3 simple: solo el saldo («Tienes 4,200 dólares digitales»), dos botones de 64 px [Recibir] [Sacar] y el peor caso en una frase.
- Confirmaciones en letras: «Vas a sacar **ochocientos dólares** a **Cuenta del contador**. Sale el martes a las 10:00 a. m.»
- P4 simple: el mismo layout, con texto de 22 px y [[No fui yo, frenar]] de 64 px. El secundario es «Sí fui yo».
