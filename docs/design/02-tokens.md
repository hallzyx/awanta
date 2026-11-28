# 02 · Design tokens

Archivo fuente: **`docs/design/tokens.css`**. Se copia a `app/src/styles/tokens.css` y se importa en `globals.css` antes de `@tailwind base`. Solo modo claro (el modo oscuro está fuera de alcance, PRD 7.2).

## 1. Paleta

### 1.1 Colores base

| Token | Hex | Rol | Nota emocional |
|---|---|---|---|
| `arena-50` | `#FAF6EF` | Fondo de app | Papel cálido: «esto es de casa», no pantalla de banco |
| `arena-100` | `#F3ECDF` | Superficie hundida, barras vacías | |
| `arena-200` | `#E2D9C8` | Bordes decorativos | No transmite estado |
| `arena-400` | `#8E8676` | Borde de campos y botón secundario | Cumple 3:1 para componentes de UI |
| `tinta-900` | `#1C2826` | Texto principal, cifras | Casi negro, verdoso y cálido |
| `tinta-700` | `#3D4A47` | Texto secundario | |
| `tinta-500` | `#5E6966` | Texto de apoyo, metadatos | |
| `calma-50` | `#EEF6F3` | Fondo de mensajes tranquilizadores | |
| `calma-100` | `#DDEDE8` | Chips de estado seguro, halos | |
| `calma-700` | `#1F5C55` | **Marca y acción principal**, estados seguros, foco | **Color de calma** |
| `calma-800` | `#174640` | Hover/pressed de primario | |
| `espera-100` | `#F7EBD3` | Fondo de «en espera» | |
| `espera-300` | `#F2C46B` | Acento sobre fondo oscuro | |
| `espera-400` | `#D9A03F` | Arena del reloj y barra de progreso (**solo decorativo**) | «Hay tiempo» |
| `espera-700` | `#8A5A10` | Texto sobre `espera-100` | |
| `frenar-50` | `#F8E9E6` | Fondo del botón «Frenar» suave | |
| `frenar-100` | `#F0D3CE` | Borde del botón «Frenar» suave | |
| `frenar-600` | `#A3443A` | **Botón Frenar / Poner todo a salvo** | **Rojo apagado** (ladrillo) |
| `frenar-700` | `#86352D` | Pressed, texto sobre `frenar-50` | |
| `practica-100` | `#E6ECF5` | Fondo de «Modo práctica» / «Vista previa» | |
| `practica-700` | `#2F4C7A` | Texto de rótulos de honestidad | Azul pizarra: informativo, distinto de todo lo demás |

**Reglas de uso del color**
- **Rojo (frenar) solo en acciones que devuelven el control**: «No fui yo, frenar», «Frenar este retiro», «Poner todo a salvo». Nunca en titulares, íconos de alerta ni textos de error.
- **Ámbar = espera.** Las alertas de «retiro en espera» usan ámbar, no rojo. La espera es protección, no peligro.
- **Errores** (de red, de formato) usan `tinta-900` sobre `espera-100` con ícono de información. No usan rojo, porque un error técnico no es culpa ni peligro de la persona.
- **El color nunca va solo:** todo estado lleva además texto e ícono.

### 1.2 Contraste verificado (WCAG 2.1, fórmula de luminancia relativa)

Calculado con script (fórmula WCAG). AA exige 4.5:1 en texto normal, 3:1 en texto grande (≥ 24 px o ≥ 18.66 px en negrita) y 3:1 en componentes de UI.

| Texto / primer plano | Fondo | Razón | Resultado |
|---|---|---|---|
| tinta-900 `#1C2826` | arena-50 `#FAF6EF` | **14.12:1** | AAA |
| tinta-900 | blanco | **15.21:1** | AAA |
| tinta-700 `#3D4A47` | arena-50 | **8.59:1** | AAA |
| tinta-700 | arena-100 `#F3ECDF` | **7.88:1** | AAA |
| tinta-500 `#5E6966` | arena-50 | **5.29:1** | AA |
| tinta-500 | blanco | **5.69:1** | AA |
| blanco | calma-700 `#1F5C55` | **7.72:1** | AAA (botón primario) |
| blanco | calma-800 `#174640` | **10.57:1** | AAA |
| calma-700 | calma-100 `#DDEDE8` | **6.38:1** | AA (chip seguro) |
| calma-700 | arena-50 | **7.17:1** | AAA (enlaces) |
| calma-700 | arena-100 | **6.57:1** | AA |
| blanco | frenar-600 `#A3443A` | **6.10:1** | AA (botón Frenar) |
| blanco | frenar-700 `#86352D` | **8.20:1** | AAA |
| frenar-700 | frenar-50 `#F8E9E6` | **6.95:1** | AA (Frenar suave) |
| frenar-600 | arena-50 | **5.66:1** | AA |
| espera-700 `#8A5A10` | espera-100 `#F7EBD3` | **5.01:1** | AA (chip en espera) |
| espera-700 | blanco | **5.91:1** | AA |
| tinta-900 | espera-100 | **12.87:1** | AAA (mensajes de error) |
| practica-700 `#2F4C7A` | practica-100 `#E6ECF5` | **7.26:1** | AAA (Modo práctica) |
| arena-50 | tinta-900 | **14.12:1** | AAA (banda VISTA PREVIA) |
| espera-300 `#F2C46B` | tinta-900 | **9.33:1** | AAA (acento en banda) |
| arena-400 `#8E8676` | blanco | **3.61:1** | ≥ 3:1 UI (bordes de campo) |
| calma-700 (anillo de foco) | arena-50 | **7.17:1** | ≥ 3:1 UI |
| espera-400 `#D9A03F` | blanco | 2.32:1 | ❌ **Prohibido para texto**: solo decorativo (barra, arena del reloj) |
| tinta-500 claro `#7C8582` (deshabilitado) | blanco | 3.79:1 | Exento (WCAG 1.4.3 no aplica a deshabilitados), pero se acompaña de texto que explica por qué está deshabilitado |

## 2. Tipografía (Google Fonts)

| Rol | Fuente | Pesos | Por qué |
|---|---|---|---|
| Display (títulos emocionales: «Respira…», bienvenida, «Listo») | **Fraunces** (opsz) | 500, 600 | Serifa suave y humana: voz de persona, no de sistema |
| UI, cuerpo y **todas las cifras** | **Figtree** | 400, 500, 600, 700 | Sans amable y muy legible, con buena `tnum` para cuentas regresivas que no «bailan» |

```html
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Fraunces:opsz,wght@9..144,500;9..144,600&display=swap" rel="stylesheet">
```
En Next.js conviene usar `next/font/google` (`Figtree`, `Fraunces`) con `variable: '--font-ui'` / `'--font-display'`.

**Regla:** los montos y la cuenta regresiva **siempre** en Figtree con `tabular-nums`, nunca en Fraunces. Con miedo se leen números, no estilo.

### Escala

| Token | Normal | Modo simple | Uso |
|---|---|---|---|
| `text-xs` | 14 px | 20 px | Metadatos, rótulos (nunca instrucciones) |
| `text-sm` | 16 px | 20 px | Texto base mínimo |
| `text-md` | 18 px | 22 px | Lectura, botones |
| `text-lg` | 20 px | 24 px | Subtítulos |
| `text-xl` | 24 px | 28 px | Títulos de tarjeta |
| `text-2xl` | 30 px | 34 px | Títulos de pantalla |
| `text-3xl` | 40 px | 48 px | Saldo, monto de retiro |
| `text-4xl` | 52 px | 52 px | Cuenta regresiva |

Interlineado: 1.15 (títulos), 1.3 (snug), 1.5 (cuerpo; 1.55 en Modo simple). Ancho de lectura de 32 a 60 caracteres.

## 3. Espaciado (base 4 px)

`1=4 · 2=8 · 3=12 · 4=16 · 5=20 · 6=24 · 8=32 · 10=40 · 12=48 · 16=64` (px).
- Gutter lateral móvil: **16 px**. Columna de contenido de 480 px máx. (`--content-max`), centrada en escritorio.
- Separación entre bloques de una pantalla: 16 px. Entre secciones: 24 a 32 px.
- Separación entre botones apilados: 10 a 12 px (evita toques erróneos entre «Frenar» y «Fui yo»).

## 4. Radios

`sm 8` (chips) · `md 12` (botones, campos) · `lg 16` (tarjetas) · `xl 24` (hojas/modales) · `full` (avatares, puntos).

## 5. Sombras (tinte cálido)

| Token | Valor | Uso |
|---|---|---|
| `shadow-1` | `0 1px 2px rgba(60,45,20,.06), 0 1px 1px rgba(60,45,20,.04)` | Tarjetas |
| `shadow-2` | `0 4px 12px rgba(60,45,20,.08), 0 1px 3px rgba(60,45,20,.06)` | Tarjeta activa, menú |
| `shadow-3` | `0 12px 32px rgba(60,45,20,.12), 0 2px 6px rgba(60,45,20,.06)` | Hojas, modales |
| `ring-focus` | `0 0 0 3px var(--bg), 0 0 0 5px var(--focus)` | Foco visible |

## 6. Movimiento

| Token | Valor | Uso |
|---|---|---|
| `dur-fast` | 120 ms | Presión de botón (escala 0.98) |
| `dur-base` | 200 ms | Hover, cambio de estado |
| `dur-slow` | 320 ms | Entrada de tarjetas y hojas (fade + 8 px hacia arriba) |
| `dur-calm` | 600 ms | Check de éxito (escala 0.6 → 1) |
| `dur-breath` | 4000 ms | Círculo «Respira» (P5) |
| `dur-hold` | 3000 ms | Mantener presionado (P5) |
| `ease-out` | `cubic-bezier(.2,.8,.2,1)` | Casi todo |
| `ease-in-out` | `cubic-bezier(.45,0,.25,1)` | Respiración |

**Principios:** nada rebota, nada parpadea y nada tiembla (aunque sea un error). Con `prefers-reduced-motion` se quitan todas las animaciones salvo la duración de 3 s del hold, que es una regla anti-error y no decoración. En ese caso el progreso se muestra con números (3, 2, 1).

## 7. Tamaños táctiles

| Token | Normal | Modo simple |
|---|---|---|
| `touch-min` | 44 px | 56 px |
| `btn-h` (botón principal) | 52 px | 64 px |
| Botón «Poner todo a salvo» (hold) | 60 px | 72 px |

## 8. Tailwind: `theme.extend`

```ts
// tailwind.config.ts
import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        arena:   { 50: "#FAF6EF", 100: "#F3ECDF", 200: "#E2D9C8", 400: "#8E8676" },
        tinta:   { 500: "#5E6966", 700: "#3D4A47", 900: "#1C2826" },
        calma:   { 50: "#EEF6F3", 100: "#DDEDE8", 700: "#1F5C55", 800: "#174640" },
        espera:  { 100: "#F7EBD3", 300: "#F2C46B", 400: "#D9A03F", 700: "#8A5A10" },
        frenar:  { 50: "#F8E9E6", 100: "#F0D3CE", 600: "#A3443A", 700: "#86352D" },
        practica:{ 100: "#E6ECF5", 700: "#2F4C7A" },
        // alias semánticos (leen las variables de tokens.css)
        bg: "var(--bg)", surface: "var(--surface)",
        primary: { DEFAULT: "var(--primary)", hover: "var(--primary-hover)" },
        stop: { DEFAULT: "var(--stop)", hover: "var(--stop-hover)", bg: "var(--stop-bg)", text: "var(--stop-text)" },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        ui: ["var(--font-ui)", "system-ui", "sans-serif"],
      },
      fontSize: {
        xs: ["var(--text-xs)", { lineHeight: "1.4" }],
        sm: ["var(--text-sm)", { lineHeight: "1.5" }],
        base: ["var(--text-sm)", { lineHeight: "1.5" }],
        md: ["var(--text-md)", { lineHeight: "1.5" }],
        lg: ["var(--text-lg)", { lineHeight: "1.4" }],
        xl: ["var(--text-xl)", { lineHeight: "1.3" }],
        "2xl": ["var(--text-2xl)", { lineHeight: "1.15" }],
        "3xl": ["var(--text-3xl)", { lineHeight: "1.1" }],
        "4xl": ["var(--text-4xl)", { lineHeight: "1.05" }],
      },
      borderRadius: { sm: "8px", md: "12px", lg: "16px", xl: "24px" },
      boxShadow: {
        1: "var(--shadow-1)", 2: "var(--shadow-2)", 3: "var(--shadow-3)",
        focus: "var(--ring-focus)",
      },
      minHeight: { touch: "var(--touch-min)", btn: "var(--btn-h)" },
      minWidth: { touch: "var(--touch-min)" },
      maxWidth: { content: "var(--content-max)" },
      transitionDuration: { fast: "120ms", base: "200ms", slow: "320ms", calm: "600ms" },
      transitionTimingFunction: { out: "cubic-bezier(.2,.8,.2,1)", "in-out": "cubic-bezier(.45,0,.25,1)" },
      keyframes: {
        breathe: { "0%,100%": { transform: "scale(.82)" }, "50%": { transform: "scale(1)" } },
        pop: { from: { transform: "scale(.6)", opacity: "0" }, to: { transform: "scale(1)", opacity: "1" } },
        rise: { from: { transform: "translateY(8px)", opacity: "0" }, to: { transform: "none", opacity: "1" } },
      },
      animation: {
        breathe: "breathe 4s cubic-bezier(.45,0,.25,1) infinite",
        pop: "pop 600ms cubic-bezier(.2,.8,.2,1)",
        rise: "rise 320ms cubic-bezier(.2,.8,.2,1)",
      },
    },
  },
  plugins: [],
} satisfies Config;
```

> El Modo simple se activa poniendo la clase `modo-simple` en `<html>`. Como las escalas de texto y táctiles leen variables CSS, todas las clases (`text-md`, `min-h-btn`…) crecen solas sin duplicar componentes.
