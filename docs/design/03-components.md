# 03 · Componentes base

Todos usan los tokens de `tokens.css` / `tailwind.config.ts`. Cada componente indica sus estados, tamaños mínimos, accesibilidad y **qué siente la persona** al usarlo.

**Mínimos globales**
- Objetivo táctil ≥ **44 × 44 px** (normal) y ≥ **56 px** de alto (Modo simple). Texto ≥ **16 px** (normal) y ≥ **20 px** (Modo simple).
- Foco visible en todo lo interactivo: `ring-focus` (anillo calma-700 de 2 px con 3 px de separación).
- Estados: `default · hover · pressed · focus · disabled · loading` (+ los específicos de cada componente).

---

## 1. Botones

### 1.1 Primario (calma)
Acción que avanza: «Crear mi baúl», «Confirmar», «Guardar en mi baúl», «Ver recibo».

| Estado | Estilo |
|---|---|
| default | `bg-calma-700 text-white rounded-md min-h-btn px-5 text-md font-semibold w-full` |
| hover | `bg-calma-800` |
| pressed | `scale-[.98]` (120 ms) |
| focus | `shadow-focus` |
| disabled | `bg-arena-100 text-tinta-500` + texto debajo que explica **por qué** («Ponle un nombre a tu cuenta de rescate para seguir») |
| loading | Spinner lineal de 16 px + verbo en gerundio: «Creando tu baúl…». El botón mantiene su ancho y queda `aria-busy="true"` |

Altura: 52 px (64 px en Modo simple). **Un solo primario por pantalla.**

### 1.2 Frenar (rojo apagado)
Acciones que devuelven el control: «No fui yo, frenar», «Frenar este retiro», «Poner todo a salvo».

| Variante | Uso | Estilo |
|---|---|---|
| **Frenar sólido** | Acción principal de P4 y alerta | `bg-frenar-600 text-white` · hover `bg-frenar-700` |
| **Frenar suave** | Acceso secundario (P3 «Poner todo a salvo», P5 «Frenar este retiro») | `bg-frenar-50 text-frenar-700 border-[1.5px] border-frenar-100` |

- loading: «Frenando…». Éxito: el botón se transforma en chip calma «✓ Frenado» y luego navega al recibo (P6).
- **Nunca** lleva ícono de alerta ni signo de exclamación. Si lleva ícono, es una mano abierta pequeña.
- Separación mínima de 12 px respecto de cualquier otro botón.

### 1.3 Secundario
«Fui yo, todo bien», «Probar sin dinero», «Volver».
`bg-white text-tinta-900 border-[1.5px] border-arena-400` · hover `bg-arena-100`. Misma altura que el primario.

### 1.4 Enlace / terciario
«Ver prueba pública», «¿Qué puede y qué no puede hacer Awanta?». `text-calma-700 underline underline-offset-[3px] font-semibold min-h-touch`.

### 1.5 Botón de mantener presionado (hold-to-confirm, P5)
- Mismo estilo que Frenar sólido, alto **60 px** (72 px en Modo simple). Texto de dos líneas: «Poner todo a salvo» / «mantén presionado 3 s».
- **Mientras se presiona:** un relleno `frenar-700` crece de izquierda a derecha en 3 s (lineal) y la etiqueta cuenta «Sigue presionando… 3 · 2 · 1». Si el dispositivo lo permite, vibración corta (`navigator.vibrate(10)`) en cada segundo.
- **Si suelta antes:** el relleno vuelve en 200 ms y aparece debajo, en tinta, «Soltaste antes. No se movió nada.»
- **Al completar:** vibración de 30 ms y el estado pasa a «Poniendo todo a salvo…» (loading), luego el éxito.
- **Teclado:** mantener `Espacio` o `Enter` (sin repetición). **Lector de pantalla:** `aria-describedby` con «Mantén presionado 3 segundos. Si sueltas antes, no pasa nada»; `aria-live` anuncia los segundos.
- **Accesibilidad motora:** si `pointercancel` se dispara 2 veces seguidas, se ofrece un enlace alternativo: «¿Te cuesta mantenerlo? Confírmalo en dos pasos», que abre un diálogo con el destino y un botón «Sí, poner todo a salvo».

---

## 2. Tarjeta de preset (P2 / onboarding paso 3)

```
┌──────────────────────────────────────┐
│ ◉ Equilibrado          [Recomendado] │
│   Sale al instante: hasta 30 USDC/día│
│   Lo grande espera: 24 h             │
└──────────────────────────────────────┘
```
- Implementación: `role="radiogroup"` con 3 `role="radio"` (o `<input type=radio>` estilizado). Toda la tarjeta es tocable; mínimo 72 px de alto.
- **Estados:** default `bg-white border border-arena-200` · hover `border-arena-400` · **seleccionada** `border-2 border-calma-700 bg-calma-50` + radio relleno + check · focus `shadow-focus` · disabled (no aplica).
- Chip «Recomendado» `bg-calma-100 text-calma-700` solo en Equilibrado, y viene **preseleccionado**.
- Ícono de reloj de arena con 1, 2 o 3 «granos» para dar una pista visual de la duración de la espera.
- Debajo del grupo, siempre: *«Cambiar estas reglas para hacerlas más flojas también espera. Así nadie puede subir tu límite a escondidas.»*
- Modo simple: las tarjetas se apilan a ancho completo con 20 px de texto y se ocultan los números de detalle tras «Ver detalles».

## 3. Campo de cuenta de rescate con nombre

El paso más difícil del onboarding (PRD 8.1). Diseño en tres partes:

```
¿A dónde va tu plata si algo sale mal?
Elige una cuenta que NO esté en este celular.

Nombre de la cuenta *
┌──────────────────────────────────────┐
│ Mi Binance                           │
└──────────────────────────────────────┘
Ej.: «Mi Binance», «Cuenta de mi hermana»

Dirección de la cuenta *
┌───────────────────────────────┬──────┐
│ 9xQe…………………………………7Kq2          │ [QR] │
└───────────────────────────────┴──────┘
[Pegar]
✓ Formato válido · termina en …7Kq2
```
- **Nombre primero, dirección después:** el nombre es lo que la persona entiende. Es obligatorio, de 2 a 24 caracteres.
- Dirección: botón «Pegar» (portapapeles) y botón QR de 44 × 44. Tras pegar, el campo **resume** la dirección (primeros 4 … últimos 4) y destaca los **últimos 4 en negrita**, porque son los que la persona va a reconocer después.
- **Estados:**
  - vacío: borde `arena-400`, ayuda en `tinta-500`.
  - focus: borde `calma-700` 2 px.
  - válido: ícono ✓ calma + «Formato válido · termina en …7Kq2».
  - inválido: borde `frenar-600` 2 px + mensaje en tinta-900 sobre `espera-100`: «Esa dirección no parece de Solana. Revisa que la copiaste completa.» (ícono ⓘ, sin rojo en el texto).
  - **coincide con tu app de pagos conectada**: aviso ámbar: «Esta es la misma cuenta que usas para gastar. Si te roban el celular, también la tendrían. Elige otra.» El botón Continuar queda deshabilitado.
- Casilla obligatoria: «☐ Esta cuenta no está en este celular».
- Enlace opcional: «Hacer envío de prueba de 1 USDC» (PRD §16). **[Por confirmar si entra en H3]**
- `autocomplete="off"`, `spellcheck="false"`, `inputmode="text"`, fuente con `tnum`.

## 4. Cuenta regresiva

```
        Sale en
   23 h 41 min
 ▓▓░░░░░░░░░░░░░░░░░░
 Domingo 29 nov, 6:00 p. m.
```
- Cifra en Figtree 700 `text-4xl tabular-nums`; unidades («h», «min») en 22 px `tinta-700`.
- Barra: pista `arena-100`, relleno `espera-400`, 8 px de alto con radio completo. Avanza hacia la hora de salida.
- **Siempre** muestra la **hora exacta** de salida además de lo que falta (PRD §5.1: «hora exacta de salida»).
- **Granularidad:** más de 1 h muestra «h min» y se actualiza cada minuto; menos de 1 h muestra «min s»; en Modo práctica (60 s) muestra segundos grandes.
- `aria-live="polite"` que anuncia **solo cada 15 min** (o cada 10 s en Modo práctica) para no saturar el lector de pantalla. El texto completo va en `aria-label`: «Sale en 23 horas y 41 minutos, el domingo 29 de noviembre a las 6:00 p. m.».
- **Estados:** en espera (ámbar) · **lista para salir** («Ya puede salir. Confírmalo para enviarla.» con botón primario) · frenado (chip calma «Frenado ✓», barra gris) · enviado (chip calma «Enviado ✓»).
- Si el reloj del dispositivo y la cadena difieren, manda la hora de la cadena (`executable_at`).

## 5. Banda «VISTA PREVIA»

```
┌───────────────────────────────────────────────┐
│ VISTA PREVIA · No conectado a ningún exchange │  ← fija arriba
└───────────────────────────────────────────────┘
```
- `position: sticky; top: 0`, de ancho completo, `bg-tinta-900 text-arena-50` (14.12:1), 14 px en mayúsculas con tracking 0.04em, 40 px de alto mínimo y un punto `espera-300` al inicio.
- Se repite en el pie de la pantalla y en todo valor simulado: «(ejemplo)».
- No se puede cerrar ni ocultar. Es la honestidad del producto (PRD 10).
- `role="note"`.

## 6. Rótulo «Modo práctica»

- Chip `bg-practica-100 text-practica-700 rounded-sm px-2.5 py-1 text-xs font-semibold` con un punto.
- Va **siempre** en la barra superior de todas las pantallas cuando la red es devnet.
- Al tocarlo se abre una hoja: «Estás en Modo práctica: usas dinero de prueba, no dólares reales. Aquí la espera dura 60 s para que puedas ver cómo funciona.»
- En los recibos aparece como sello en la cabecera: «Modo práctica · dinero de prueba».

## 7. Recibo (P6)

```
┌──────────────────────────────────────┐
│ Modo práctica · dinero de prueba     │
│               (✓)                    │
│         Retiro frenado               │
│          1,500 USDC                  │
│ ──────────────────────────────────── │
│ Iba a        Mi Binance (…7Kq2)      │
│ Pedido       sáb 28 nov, 6:00 p. m.  │
│ Frenado      sáb 28 nov, 6:19 p. m.  │
│ Lo frenó     Tú (Camila)             │
│ Código de recibo   4fQ…9aZ  [Copiar] │
│ ──────────────────────────────────── │
│ [ Compartir recibo ]                 │
│ Ver prueba pública ↗                 │
│ Esto queda en un registro público    │
│ que nadie puede borrar. Se ve        │
│ técnico; no tienes que entenderlo,   │
│ es tu prueba.                        │
└──────────────────────────────────────┘
```
- Estilo de **comprobante de pago**: tarjeta blanca con borde inferior dentado (SVG) y la cabecera con el check grande en calma-700 (88 px, animación `pop`).
- Tipos de recibo: **Retiro frenado** · **Enviado** · **Guardado en tu baúl** (depósito) · **Todo a salvo** · **Regla cambiada**. Siempre en calma; el recibo es alivio, nunca rojo.
- «Compartir recibo» usa `navigator.share` (texto + URL pública del recibo); si no está disponible, «Copiar enlace». El texto compartido: «Frené un retiro de 1,500 USDC en mi baúl Awanta. Prueba: <enlace>».
- El recibo se puede abrir sin conectar la app de pagos (ruta pública `/recibo/[codigo]`).
- Estados: cargando (esqueleto con la forma del recibo y «Preparando tu recibo…») · error («Tu movimiento sí quedó registrado, pero no pudimos armar el recibo. Toca para reintentar.»).

## 8. Alerta (en app; mismo contenido para Telegram)

Variantes por **tono**, nunca por gravedad alarmista:

| Variante | Fondo / ícono | Ejemplo | Acción |
|---|---|---|---|
| **Espera** (retiro o cambio de reglas pedido) | `espera-100` / reloj de arena | «Se pidió sacar 1,500 USDC a Mi Binance. Sale el dom 29 nov, 6:00 p. m. ¿No fuiste tú? Frénalo aquí.» | Frenar sólido + «Fui yo» |
| **Calma** (éxito, todo bien) | `calma-50` / check | «Retiro frenado. Tu plata sigue en tu baúl.» | Ver recibo |
| **Info** (errores técnicos, red) | `espera-100` + ⓘ en tinta | «No pudimos conectar con la red. Tu plata no se movió. Reintentamos en 5 s.» | Reintentar |
| **Práctica** | `practica-100` | «Esto es dinero de prueba.» | — |

- Anatomía: ícono 24 px, título en una línea (semibold), cuerpo de máximo 2 líneas y una sola acción principal.
- `role="alert"` **solo** para «retiro pedido». El resto usa `role="status"`.
- **Telegram** (mismo texto, sin emojis de sirena): «Awanta · Se pidió sacar 1,500 USDC a "Mi Binance" (…7Kq2). Sale el dom 29 nov a las 6:00 p. m. ¿No fuiste tú? Frénalo aquí: <enlace>».

## 9. Otros elementos pequeños

| Elemento | Nota |
|---|---|
| **Chip de estado** | `a salvo` (calma), `en espera` (espera), `frenado` (calma con ✓), `práctica` (práctica). Siempre con texto. |
| **Fila de destino** | Avatar con iniciales (calma-700, 44 px) + nombre (bold) + «(…7Kq2)» en tinta-700. Nunca la dirección completa en primer nivel. |
| **Tarjeta «peor caso»** | `calma-50` con ícono de candado: «Si alguien entra a tu cuenta, arriesga como máx. 30 USDC hoy.» Es fija en el panel. |
| **Barra superior** | 56 px: marca o «← Mi baúl» + chip Modo práctica. |
| **Esqueletos de carga** | `arena-100` con brillo sutil (desactivado con movimiento reducido), con la misma forma que el contenido final. |

## 10. Modo simple: diferencias por componente

| Componente | Normal | Modo simple |
|---|---|---|
| Botón | 52 px, 18 px | **64 px, 22 px** |
| Hold | 60 px | 72 px |
| Texto mínimo | 16 px | **20 px** |
| Acciones del panel | Recibir · Sacar · Llevar a soles | **Recibir · Sacar** (solo 2) |
| Montos | «1,500 USDC» | «1,500 dólares digitales» + en letras en la confirmación: «mil quinientos dólares» |
| Presets | 3 tarjetas con números | 3 tarjetas con frase («Sale poco, espera 3 días») |
| Configuración | Visible en el menú | Escondida tras «Más opciones» |
