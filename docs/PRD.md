# Awanta — PRD (Product Requirements Document)

> **Tu baúl seguro en Solana. Tu plata espera; tú decides si sale.**
> Proyecto para la Dev3Pack Global Hackathon (Solana), 27–29 nov 2026.
> Versión 1.0 · 27 nov 2026 · Documento vivo: se actualiza al cerrar cada hito.

**Cómo leer este documento**
- Secciones 1–7: **producto** (qué es, por qué existe, para quién, qué sentimiento buscamos).
- Secciones 8–10: **experiencia** (lenguaje, pantallas, confianza, fiat).
- Sección 11: **hitos** (qué se construye, en qué orden y con qué criterio de "terminado").
- Sección 12: **especificación técnica** (cuentas, instrucciones, invariantes).
- Secciones 13–17: demo, hackathon, métricas, riesgos y checklist.

> Marcas usadas: **[Decidido]** ya acordado · **[Supuesto]** cosa que asumimos y hay que confirmar · **[Por verificar]** dato externo que aún no se confirmó.

---

## 1. Resumen ejecutivo

**Awanta** es un **baúl para guardar dólares digitales (USDC) en Solana**, pensado para gente que recibe dinero en stablecoins pero **no es técnica**. Funciona junto a la wallet que la persona ya usa: la wallet es para **gastar**, Awanta es para **guardar**.

Su regla central es simple: **lo pequeño sale al instante, lo grande espera**. Mientras espera, el dueño (o una persona de confianza) puede **frenarlo**. Si algo huele mal, un botón manda todo a una **cuenta de rescate** que se definió de antemano y que nadie puede cambiar de golpe.

El programa on-chain (Rust/Anchor) hace cumplir esas reglas aunque roben la llave del usuario. Ningún servidor, ni siquiera el equipo de Awanta, puede saltárselas.

**Qué se vende en una línea:** *"Tu app de pagos es para gastar; Awanta es para guardar: los retiros grandes esperan y tú decides si salen."*

**Qué la hace distinta:** no es "otra wallet". Es una capa de protección **de una sola persona**, sin coordinar firmantes, con lenguaje de barrio y diseñada para que la confianza se sienta desde el primer minuto.

---

## 2. Nombre, esencia y sentimiento

### 2.1 El nombre
**Awanta** viene de **"aguanta"** (aguantar), escrito como se dice en la calle. Es el "¡alto, espérate un toque!" que le dirías a un amigo antes de que haga algo de lo que se puede arrepentir. **[Decidido]** Se escribe **Awanta** (con W).

Por qué funciona:
- Es **corto, oral y cálido**: se puede decir en voz alta y recordar.
- Transmite **pausa con cuidado**, no bloqueo frío.
- Tiene doble lectura útil: *"aguanta"* = esperar y también = resistir.
- Suena a **peruano sin ser exclusivo**: se entiende en la región.

> **[Por verificar]** Antes de publicar: buscar si el nombre/dominio/usuario (awanta.*) y la marca están libres, y probar con 3–5 personas que no lo conocen si les suena como "cuidar mi plata" y no como "algo que me frena".

### 2.2 El sentimiento que queremos compartir
Awanta debe dar la sensación de **un vecino de confianza que te cuida la plata**, no de una caja fuerte de banco ni de una herramienta de hacker.

| Queremos que sientan | Cómo se logra | Lo que evitamos |
|---|---|---|
| **Tranquilidad** | Peor caso siempre visible ("hoy arriesgas máx. 30 USDC"); espera presentada como protección | Alarmismo, miedo, tono de "te van a robar" |
| **Control** | Cada acción tiene "frenar"; nada es irreversible durante la espera | Pantallas con decisiones difíciles o técnicas |
| **"Es mío"** | Nombres propios ("Mi Binance"), personalización con presets, sin jerga | Direcciones largas, términos cripto |
| **Cercanía** | Español peruano claro, frases cortas, un verbo propio | Tono corporativo o infantil |
| **Honestidad** | Rótulos claros ("Modo práctica", "Vista previa"); decir qué NO hace | Promesas tipo "100 % seguro" o "garantizado" |

### 2.3 Voz y tono
- **Cercana, directa, sin jerga.** Habla como alguien que te explica en la mesa, no como un manual.
- **Calma ante el peligro.** En una alerta: *"¿No fuiste tú? Frénalo aquí."*, no *"¡ALERTA DE SEGURIDAD!"*.
- **Verbos cortos:** guardar, esperar, frenar, poner a salvo.
- **Nunca** prometer lo que no controlamos ("seguro", "garantizado", "recuperamos tu dinero").

### 2.4 Vocabulario oficial (la palabra "baúl" manda)
**[Decidido]** Se usa **baúl** (no "cofre"). El copy del producto usa estas palabras:

| En vez de… | Decimos… |
|---|---|
| wallet / billetera cripto | "tu app de pagos" (ej. Phantom) / "tu cuenta para gastar" |
| vault / cofre | **tu baúl** |
| smart contract / programa / on-chain | "las reglas de tu baúl" / "registro público" |
| timelock / delay | **espera de seguridad** |
| emergency address / recovery | **cuenta de rescate** |
| guardian | **persona de confianza** |
| panic | **"Poner todo a salvo"** (la palabra "pánico" genera pánico) |
| cancel withdrawal | **"Frenar"** / "No fui yo, frenar" |
| sign / firmar | **confirmar** |
| transaction / tx hash | **movimiento** / **código de recibo** |
| explorer | **verificador público** |
| gas / fee | "costo de la operación (menos de 1 centavo)" |
| devnet | **"Modo práctica: dinero de prueba"** |
| USDC | **"dólares digitales (USDC)"** |
| seed phrase | no aparece nunca en la interfaz principal |

**Decisión abierta de copy** **[Supuesto]:** ¿se usa "awanta" como sustantivo de la espera? Ej.: *"Tu retiro está en awanta: sale mañana a las 6:00 p. m."* Probarlo con usuarios; si confunde, se queda solo como nombre de marca y la UI dice "en espera".

---

## 3. Visión, misión y principios

**Visión.** Que recibir y guardar dólares digitales sea tan natural y seguro como usar Yape: sin miedo, sin jerga y sin depender de ser experto.

**Misión.** Darle a cualquier persona un lugar para guardar su plata digital donde **una mala firma, un celular robado o la presión de un momento no pueden vaciarlo de golpe**.

**Qué buscamos (a nivel producto)**
1. Que una persona no técnica **cree su baúl en menos de 3 minutos** y entienda qué pasa si algo sale mal.
2. Que la **espera** se perciba como cuidado, no como fricción.
3. Que el sistema **funcione aunque el usuario falle** (le roban la llave, firma algo malo, lo presionan).
4. Que la confianza se construya con **hechos verificables** (código abierto, reglas públicas, recibos), no con promesas.

**Qué NO buscamos (por ahora)**
- Ser una wallet completa, un exchange ni un banco.
- Hacer trading, yield ni DeFi.
- Custodiar fondos de nadie (Awanta nunca puede mover la plata del usuario).
- Integrar rampas fiat reales durante el hackathon.

**Principios de diseño**
1. **Lo peor que puede pasar, siempre visible.**
2. **Una decisión por pantalla** (especialmente en Modo simple).
3. **La espera es protección, no castigo.**
4. **Los destinos se nombran, no se pegan** (etiquetas humanas, solo últimos 4 caracteres).
5. **Primero frenar, después rescatar.** Ante una alerta, la acción principal es "Frenar".
6. **Las alertas son el producto.** Sin aviso, la espera no sirve.
7. **La prueba se ofrece, no se impone** (enlace al verificador al final del recibo).
8. **Honestidad en los rótulos** ("Modo práctica", "Vista previa", "Simulado").
9. **Reglas asimétricas:** hacer el baúl más estricto es inmediato; hacerlo más laxo espera. (Ver sección 12.)

---

## 4. Problema y oportunidad

**El problema.** Quien recibe dinero en stablecoins hoy tiene un dilema:
- Dejar todo en su wallet de gasto: **cómodo, pero expuesto** (celular robado, enlace malicioso, firma apurada, presión de un tercero).
- Mandarlo a un exchange: siente que **ya no es suyo**.
- Usar una hardware wallet: **caro y engorroso** para quien no es técnico.

No hay un término medio simple: *"quiero que siga siendo mío, pero que no se vacíe en un minuto"*.

**La oportunidad.** Un baúl personal con **espera de seguridad** y **marcha atrás**, que trabaje junto a la wallet que la persona ya usa.

**Cómo responder "¿por qué no Squads / otra solución existente?"** **[Por verificar]**
Los límites de gasto y multifirma ya existen (por ejemplo, Squads), pensados sobre todo para **tesorerías de equipos**. Awanta apunta a **una sola persona**, sin coordinar firmantes, con espera de seguridad, cuenta de rescate fija y lenguaje para no técnicos. Antes del pitch hay que revisar con calma qué hace exactamente cada alternativa y no afirmar más de lo que se verificó.

---

## 5. Usuarios

> Los personas son **hipótesis de trabajo**, no resultados de investigación. Validar con 3–5 personas reales antes del domingo.

### 5.1 Camila, 27, diseñadora freelance en Lima (persona principal)
- Cobra en **USDC** de clientes de EE. UU. y España. Tiene 2,000–4,000 USDC de colchón.
- Usa Phantom, pero **no es técnica**. Guarda casi todo en la misma wallet con la que firma cosas.
- **Miedo:** que le roben el celular o firmar un enlace malicioso.
- **Disparador de adopción:** a una conocida le vaciaron la wallet.
- **Qué hace en Awanta (≈10 min):** conecta su wallet, elige preset *Equilibrado*, define su cuenta de rescate, activa alertas, mueve ~2,000 USDC al baúl y deja ~200 para gastar.
- **Cuándo siente confianza:** retira 20 USDC al instante, ve su recibo; luego pide 1,000 y le llega el aviso con la hora exacta de salida.
- **Riesgo de abandono:** necesita pagar algo urgente y la espera la frustra.

### 5.2 Don Julio, 52, dueño de una ferretería (persona secundaria)
- Recibe pagos en USDC de proveedores del extranjero. **No es técnico.**
- **Preocupación:** que un familiar o empleado use su celular, o moverlo todo bajo presión.
- **Qué hace:** entra con su **correo** (sin extensiones), elige preset *Estricto*, pone a su contador como persona de confianza (solo puede **frenar**, nunca sacar).
- **Cuándo siente confianza:** alguien agarra el celular para "mover algo" y le llega el aviso; toca **"No fui yo, frenar"**.
- **Necesita:** **Modo simple** (texto grande, pocas opciones, confirmaciones en palabras).

### 5.3 Trabajos por hacer (Jobs To Be Done)
1. *"Quiero guardar mis dólares digitales sin que se puedan vaciar de golpe."*
2. *"Si algo sale mal, quiero tiempo para reaccionar."*
3. *"Quiero entender qué pasa con mi plata sin leer jerga."*
4. *"Quiero poder llevar mi plata a soles cuando la necesite."*

---

## 6. Propuesta de valor y posicionamiento

**Frase de posicionamiento (≤120 caracteres):**
*"Tu app de pagos es para gastar; Awanta es para guardar: los retiros grandes esperan y tú decides si salen."*

**Taglines candidatos** **[Supuesto: elegir uno]**
- *Awanta: tu plata, con freno de mano.*
- *Awanta. Espérate un toque, tu plata está segura.*
- *Tu baúl seguro.*

**Beneficios clave**
- **Protege contra el robo de llave o la firma apurada** sin cambiar de wallet.
- **Reversible durante la espera** (frenar).
- **Peor caso acotado y visible.**
- **Sin jerga:** pensado para quien no es cripto-nativo.
- **Verificable:** código abierto y reglas públicas.

**Cómo se compara (a alto nivel)**

| Alternativa | Qué ofrece | Limite frente a Awanta |
|---|---|---|
| Dejar todo en la wallet | Comodidad | Sin freno ante robo o firma mala |
| Exchange | Custodia de un tercero | La persona siente que ya no es suya |
| Hardware wallet | Seguridad fuerte | Cara y engorrosa para no técnicos |
| Multifirma de equipos | Reglas y firmantes | Pensada para tesorerías, no para una persona **[por verificar]** |

---

## 7. Alcance

### 7.1 Dentro del alcance (hackathon)
- Programa Solana en Rust (Anchor) con las reglas del baúl, desplegado en **devnet** (Modo práctica).
- Web app (Next.js) en español peruano.
- Alertas por Telegram.
- Recibo compartible con prueba pública.
- Vista previa **simulada y rotulada** de "Llevar a soles".
- Repo público, README, video demo (<3 min) y demo en vivo.

### 7.2 Fuera del alcance (hackathon)
- Rampas fiat reales, KYC, mainnet con dinero real, auditoría.
- Passkeys, app móvil nativa, WhatsApp Business, modo oscuro.
- Cualquier promesa de seguro o garantía.

### 7.3 Supuestos importantes
- **[Supuesto]** Equipo de 1–3 personas, buen nivel web/TypeScript; Rust/Anchor con curva (se permite código asistido por IA).
- **[Supuesto]** USDC de prueba propio en devnet (mint creado por nosotros) para el Modo práctica.
- **[Por verificar]** Que la wallet embebida con correo funcione en devnet y cómo se pagan las comisiones.
- **[Por verificar]** Que Telegram + un listener de eventos sean confiables en el demo en vivo.

---

## 8. Experiencia: principios, onboarding y pantallas

### 8.1 Onboarding "Web 2.5"
Meta: **baúl creado en menos de 3 minutos**, sin frase semilla ni jerga.

| Opción | Confianza | Recuperación | Esfuerzo (20 h) |
|---|---|---|---|
| **Conectar Phantom** (wallet adapter) | Alta con quien ya la usa (Camila) | Depende de la frase semilla de la persona | Bajo (1–2 h) |
| **Correo/Google + wallet embebida** (p. ej. Privy; hay plantilla oficial Solana+Privy **[por verificar devnet y comisiones]**) | Alta con no técnicos (Don Julio) | Con el correo, pero **depende de un proveedor** | Medio (3–5 h) |
| **Passkeys** | Muy buena sensación | Modelo inmaduro en Solana | **No viable en 20 h** |
| **Híbrido** (Phantom + correo) | La mejor para producto real | Dos rutas | Para producto real, no para el demo |

**Decisión:**
- **Demo:** conectar Phantom (Hito 3). **[Decidido]**
- **Producto real / si sobra tiempo:** híbrido con correo (Hito 6).
- **Honestidad:** con login social, el **baúl** sigue rigiéndose por reglas públicas, pero la **cuenta dueña** depende de un proveedor. Se comunica así: *"Tu baúl se rige por reglas públicas; tu acceso se recupera con tu correo."* **Nunca** decir "100 % descentralizado".
- **Pollar:** el paquete público encontrado es un SDK de autenticación para **Stellar**; no diseñar alrededor de él sin confirmar con los organizadores **[por verificar]**.

**Flujo de onboarding (objetivo <3 min):**
1. Bienvenida y "Cómo funciona en 30 s" (20 s).
2. Conectar / entrar con correo (30 s).
3. Elegir preset (15 s).
4. Cuenta de rescate: pegar o escanear y ponerle nombre (60 s) — **paso más difícil**.
5. Persona de confianza, opcional (20 s).
6. Activar alertas por Telegram (30 s).
7. Confirmar y crear baúl (15 s).
8. Depositar (20 s).

### 8.2 Presets (en vez de números crudos)
| Preset | Sale al instante (por día) | Espera para retiros grandes |
|---|---|---|
| **Tranquilo** | hasta 100 USDC | 12 h |
| **Equilibrado** *(recomendado)* | hasta 30 USDC | 24 h |
| **Estricto** | hasta 10 USDC | 72 h |

Debajo siempre: *"Cambiar estas reglas para hacerlas más flojas también espera. Así nadie puede subir tu límite a escondidas."*

> En **Modo práctica** (demo) la espera se acorta (ej. 60 s) y se rotula claramente.

### 8.3 Pantallas clave
Cada pantalla: objetivo · elementos · microcopy · señal de confianza.

**P1. Bienvenida**
- Objetivo: explicar el producto en 5 s.
- Texto: *"Tu app de pagos es para gastar. Awanta es para guardar."* · *"Los retiros grandes esperan. Si no fuiste tú, los frenas."*
- Botones: **[Probar sin dinero]** **[Crear mi baúl]**
- Pie: *"Código abierto · Awanta nunca puede mover tu plata."*
- Confianza: se puede probar sin arriesgar nada.

**P2. Crear baúl**
- Tres tarjetas de preset, cuenta de rescate con **nombre obligatorio**, persona de confianza opcional, aviso de alertas.
- Texto: *"¿A dónde va tu plata si algo sale mal? Elige una cuenta que NO esté en este celular."*
- Confianza: reglas claras en números chicos.

**P3. Panel del baúl**
- Saldo grande; *"Puedes sacar hoy: 30 USDC"*; *"Si alguien entra a tu cuenta, arriesga como máx. 30 USDC hoy"*; estado de alertas ✓; persona de confianza (*"solo puede frenar, nunca sacar"*).
- Botones: **Recibir · Sacar · Llevar a soles**.
- Confianza: el riesgo acotado y visible.

**P4. Retiro en espera**
- *"1,500 USDC a 'Mi Binance' (…7Kq2) · sale en 23 h 41 min."*
- Botón principal: **"No fui yo, frenar"**. Secundario: *"Fui yo, todo bien"*.
- Confianza: puedes arrepentirte.

**P5. Poner todo a salvo**
- Título: *"Respira. Tu plata sigue siendo tuya."*
- Primero ofrece: *"¿Solo quieres frenar un retiro? [Frenar]"*.
- Diseño **anti-error**: mantener presionado 3 s; mostrar destino fijo con nombre y fecha de registro.
- Texto: *"Todo irá a 'Mi Binance' (…7Kq2), la cuenta que elegiste el 27 nov. Nadie puede cambiar este destino ahora."*
- Después: *"Listo. 2,480 USDC llegaron a Mi Binance."*

**P6. Recibo**
- Check grande: *"Retiro frenado"* + monto, hora y quién lo frenó.
- Botones: **[Compartir recibo]** **[Ver prueba pública]**.
- Texto del enlace: *"Esto queda en un registro público que nadie puede borrar. Se ve técnico; no tienes que entenderlo, es tu prueba."*

**P7. Llevar a soles (vista previa)**
- Banda fija: **"VISTA PREVIA · No conectado a ningún exchange"**.
- Explica la ruta real (ver sección 10) y muestra tipo de cambio rotulado como *"ejemplo"*.

### 8.4 Modo simple (Don Julio) — Hito 6
- Texto ≥ 20 px, botones ≥ 56 px de alto, contraste AA o mejor.
- Un saldo y **dos botones** (Recibir / Sacar). Configuración escondida.
- Confirmaciones con nombre y monto en letras (*"ochocientos dólares"*).
- Sin "USDC" en el primer nivel: *"dólares digitales"*.

### 8.5 Dirección visual inicial **[Supuesto: se afina en diseño]**
- Tono **cálido y sereno**, no "neón cripto".
- Metáforas visuales: **baúl, candado, reloj de arena / cuenta regresiva, mano que dice "espera"**.
- Un color de **alerta suave** para "Frenar" (rojo apagado, no estridente), un color de **calma** para estados seguros.
- Tipografía legible, tamaños generosos, mucho espacio.

---

## 9. Estrategia de confianza

| Razón de desconfianza | Respuesta de diseño / producto |
|---|---|
| "Si me equivoco, lo pierdo todo" | La espera **es** la reversibilidad: "Tienes 24 h para arrepentirte". |
| "No entiendo lo que firmo" | Cada confirmación en **una frase humana** antes de cualquier dato técnico. |
| "¿Quiénes son ustedes?" | Código abierto + "Awanta nunca puede mover tu plata" (y que sea verdad) + USDC de un emisor conocido. **El diseño no lo resuelve del todo.** |
| "No sé si pasó" | **Recibo inmediato y compartible**, estilo comprobante de pago (monto, destino con nombre, hora, código). |
| "Es para expertos" | Vocabulario oficial (sección 2.4), cero jerga. |
| "Si me roban el cel, chau" | **Peor caso visible** como número ("hoy arriesgas máx. 30 USDC"). |

**Qué se puede replicar de apps de pago populares** *(observaciones del equipo de diseño, no datos verificados)*: pocas opciones, un verbo propio, confirmación visual instantánea, recibo compartible por WhatsApp, empezar con montos chicos. **Lo que NO se replica:** respaldo bancario, regulación y años de marketing masivo.

**Lo que ningún diseño arregla** *(se dice con honestidad en el README y en el pitch)*
- La desconfianza estructural hacia lo cripto y la falta de una marca respaldada.
- La necesidad de rampas reales y su liquidez en soles.
- Awanta solo protege lo que está **dentro del baúl**.
- Lo que sale al instante (dentro del límite diario) se pierde si roban la cuenta.
- La espera no sirve si la persona no mira sus alertas.
- Un programa **sin auditoría** es un riesgo real para dinero real.

---

## 10. Entrada y salida a dinero normal (fiat)

Es una disyuntiva real: sin camino a soles, el producto pierde credibilidad; con integración falsa, pierde honestidad.

**Diseño ideal**
- Botón **"Llevar a soles"** que explica la ruta real: Awanta **no cambia dinero**; manda los USDC a la cuenta de exchange de la persona, y ahí los vende por soles.
- Ese envío pasa por las reglas del baúl: montos grandes esperan, y se comunica como virtud (*"Nadie te apura"*).
- **Entrada:** pantalla **"Recibir"** con QR de depósito al baúl.

**Opciones reales en Perú** *(todas por verificar en detalle)*
- Exchanges con P2P en soles hacia Yape/Plin/banco (ojo: a veces el par es USDT, no USDC).
- Pago de QR de Yape/Plin con cripto vía algunos exchanges (requiere verificación de identidad).
- Casas de cambio cripto físicas.
- No asumir ninguna integración (incluida Pollar) sin confirmar que aplica a Solana.

**Qué es honesto mostrar en el demo**
| Elemento | Estado | Cómo se rotula |
|---|---|---|
| Retiro on-chain del baúl a una cuenta "Mi Binance" | **Real** (devnet) | "(simulada, Modo práctica)" |
| Pantalla "Llevar a soles" | **Simulada** | Banda **"VISTA PREVIA · No conectado a ningún exchange"** |
| Tipo de cambio | **Ejemplo** | Rotulado "ejemplo" |
| "Recibir" con QR | **Real** (devnet) | "Modo práctica" |

**Mensaje al jurado:** *"Awanta no compite con las rampas: se pone delante de ellas. Hoy la persona saca a su exchange de confianza; mañana integramos una rampa local como destino verificado. No conectamos ninguna en este hackathon."*

---

## 11. Hitos (entrega incremental)

> **Regla de oro:** cada hito deja el repo **desplegado en devnet, con README actualizado y la app en un estado demostrable**. Si se acaba el tiempo, lo que ya está completo se entrega. Cada hito tiene **Definición de terminado (DoD)** y qué se recorta primero.
> **Orden:** de lo core a lo "wow". No se empieza un hito sin cerrar el anterior.

### Mapa de hitos

| Hito | Nombre | Qué agrega | Tiempo estimado* | ¿Demo posible al cerrar? |
|---|---|---|---|---|
| **H0** | Arranque | Repo, entorno, devnet, mint de prueba | 1–1.5 h | No |
| **H1** | Núcleo del baúl | Crear, depositar, sacar chico, retiro grande con espera, ejecutar, frenar | 5–6 h | Parcial (por consola/tests) |
| **H2** | Seguridad completa | Poner a salvo, cambios con espera, persona de confianza | 3 h | Parcial |
| **H3** | **MVP visible** | Web con Phantom: crear baúl, panel, retiro en espera, frenar | 5 h | **Sí (MVP)** |
| **H4** | Alertas y recibo | Telegram + recibo compartible + verificador | 3 h | Sí |
| **H5** | Confianza y narrativa | Bienvenida, peor caso, modo práctica, "Llevar a soles" (vista previa) | 2.5 h | Sí (demo completo) |
| **H6** | Web 2.5 y Modo simple | Entrada con correo + Modo simple (Don Julio) | 4–5 h | Sí |
| **H7** | Extras | Blink "Frenar", SDK, mini-app de tesorería, alerta por correo | Según tiempo | Sí |
| **H8** | Más allá del hackathon | Rampas reales, auditoría, mainnet, etc. | Roadmap | — |

\*Estimaciones de planificación, no mediciones. Ajustar según tamaño del equipo.

### Calendario sugerido (hora Lima)

| Ventana | Hito |
|---|---|
| Vie 18:15–19:30 | H0 |
| Vie 19:30–00:30 | H1 (+ deploy en devnet) |
| Sáb 08:00–11:00 | H2 |
| Sáb 11:00–16:00 | H3 → **MVP visible** |
| Sáb 16:00–19:00 | H4 |
| Sáb 19:00–21:30 | H5 |
| Sáb 21:30–01:00 | **Entrega:** congelar código, video, ensayo, envío (margen de 1 h antes del cierre ~02:00 del domingo) |
| *Solo si hay holgura* | H6 y H7 |

**Realismo:** con una persona y descanso, **H0–H5 + video** es lo alcanzable. **H6 y H7 son ambición**: se hacen si el equipo es más grande, si van adelantados o si se sacrifica sueño. La estructura de hitos garantiza que, pase lo que pase, hay algo entregable.

**Dos trucos para no quedarse sin entrega**
1. **Al cerrar H3:** grabar un **video de respaldo** (aunque sea simple) y **crear el envío preliminar** en el formulario. El FAQ indica que el envío se puede editar hasta el cierre; así existe una versión válida desde el sábado.
2. **Congelar código el sábado 21:30** (solo bugs críticos). El video se graba con la última versión estable.

---

### H0 — Arranque (1–1.5 h)
**Objetivo:** tener todo listo para programar.
**Entregables**
- Repo público (licencia abierta), estructura `programs/ app/ bot/ docs/`.
- Proyecto Anchor inicializado; entorno local de pruebas funcionando.
- Mint de **USDC de prueba** en devnet y script para repartir saldo.
- README esqueleto (qué es, estado, cómo correr).
- Convención de commits (Conventional Commits, en inglés).
**DoD:** `anchor build` y un test vacío pasan; el mint de prueba existe.
**Recortar:** nada.

### H1 — Núcleo del baúl (5–6 h) · *lo más importante*
**Objetivo:** el programa decide quién saca y cuándo.
**Funcionalidad**
- Crear baúl con límite diario, espera y cuenta de rescate.
- Depositar USDC.
- **Retiro chico** instantáneo dentro del límite diario.
- **Retiro grande:** crea solicitud con cuenta regresiva; **ejecutar** tras la espera; **frenar** (cancelar).
**Criterios de aceptación**
- Un retiro por encima del límite diario **no** sale al instante.
- Una solicitud no se puede ejecutar antes de tiempo.
- Una solicitud frenada nunca se ejecuta.
- El límite diario se reinicia correctamente al pasar la ventana.
**DoD:** tests automáticos de esos casos en verde; **deploy en devnet con la dirección del programa en el README**.
**Recortar:** nada (es el corazón).

### H2 — Seguridad completa (3 h)
**Objetivo:** cerrar los agujeros que un revisor técnico buscaría.
**Funcionalidad**
- **Poner todo a salvo:** mueve todo a la cuenta de rescate (lo puede activar el dueño o la persona de confianza).
- **Cambios de configuración con espera** (hacer reglas más laxas: subir límite, bajar espera, cambiar cuenta de rescate o persona de confianza). Hacerlas más estrictas es inmediato.
- **Persona de confianza:** puede **frenar** y **poner a salvo**, nunca sacar.
**Criterios de aceptación**
- Un atacante con la llave del dueño **no puede** subir el límite y vaciar en el mismo día.
- La cuenta de rescate **no** cambia sin pasar la espera.
- La persona de confianza **no puede** crear retiros ni cambiar reglas.
**DoD:** tests de los escenarios de ataque; invariantes de la sección 12 cubiertos.
**Recortar:** la persona de confianza puede dejarse para H7 si hay presión, pero **no** los cambios con espera ni el "poner a salvo".

### H3 — MVP visible (5 h) · *primer punto en que hay demo*
**Objetivo:** que una persona vea y use el baúl desde el navegador.
**Funcionalidad**
- Conectar Phantom.
- Crear baúl con **presets** y cuenta de rescate con **nombre obligatorio**.
- **Panel del baúl:** saldo, "Puedes sacar hoy", "peor caso hoy".
- **Retiro en espera** con cuenta regresiva y botón **"No fui yo, frenar"**.
- **Sacar** (chico inmediato / grande con espera) y **Poner todo a salvo** con presionar 3 s.
- Modo práctica rotulado (devnet).
**Criterios de aceptación**
- Un usuario nuevo crea su baúl en < 3 min y entiende la pantalla sin explicación.
- El flujo "ladrón pide retiro grande → el dueño frena" funciona de punta a punta.
**DoD:** demo de 3 min grabable; **video de respaldo** grabado; **envío preliminar** creado en el formulario.
**Recortar:** pulido visual, animaciones.

### H4 — Alertas y recibo (3 h)
**Objetivo:** que la espera sirva de verdad (las alertas son el producto).
**Funcionalidad**
- **Bot de Telegram:** vinculación guiada y aviso ante retiro grande, cambio de reglas o "poner a salvo", con enlace para **Frenar**.
- **Alerta de prueba** en el onboarding; no se deja crear el baúl sin al menos un canal activo.
- **Recibo compartible** (monto, destino con nombre, hora, quién frenó/ejecutó, código) y enlace **"Ver prueba pública"**.
**Criterios de aceptación**
- Un retiro grande dispara un mensaje en segundos con la hora exacta de salida.
- El recibo se puede compartir y abrir sin tener la app.
**DoD:** demo con alerta real en vivo ensayada 3 veces.
**Recortar:** vinculación avanzada; si el listener falla en el demo, plan B con aviso en pantalla.
**[Por verificar]** Fiabilidad del listener de eventos en devnet.

### H5 — Confianza y narrativa (2.5 h)
**Objetivo:** que el producto se **sienta** confiable y el jurado entienda el valor.
**Funcionalidad**
- **Bienvenida** y **"Cómo funciona en 30 s"** (3 pasos animados).
- Sección **"Qué puede y qué NO puede hacer Awanta"** (en la app y en el README).
- **Peor caso visible** en todo el panel.
- **Vista previa "Llevar a soles"** simulada y rotulada.
- Revisión completa del **vocabulario oficial** en toda la interfaz.
**Criterios de aceptación**
- Una persona ajena al proyecto explica con sus palabras qué hace Awanta tras 30 s.
- Ninguna pantalla contiene jerga prohibida.
**DoD:** demo completo y guion final listos.
**Recortar:** animaciones del "cómo funciona".

### H6 — Web 2.5 y Modo simple (4–5 h) *(solo con holgura)*
**Objetivo:** abrir la puerta a quien no tiene wallet.
**Funcionalidad**
- **Entrada con correo/Google y wallet embebida** **[por verificar devnet y comisiones]**.
- **Modo simple** (sección 8.4) y recorrido de Don Julio.
- Mensaje honesto sobre dependencia del proveedor.
**Criterios de aceptación**
- Alguien sin extensión crea su baúl solo con su correo.
- El Modo simple pasa una revisión de contraste y tamaño de texto.
**DoD:** segundo recorrido de demo (Don Julio) grabable.
**Recortar:** si la integración falla, se deja el Modo simple solo con Phantom y se documenta como siguiente paso.

### H7 — Extras (según tiempo)
En este orden de valor/esfuerzo:
1. **Blink / enlace "Frenar"** desde la alerta.
2. **`awanta-sdk`** (cliente TypeScript reutilizable).
3. **Mini-app de tesorería de club/equipo** (mismo programa, otro uso; demuestra que no es situacional).
4. **Alerta por correo** como respaldo.

### H8 — Más allá del hackathon (roadmap)
Rampas reales a soles, auditoría del programa, mainnet con límites iniciales bajos, WhatsApp, app móvil, passkeys cuando el ecosistema madure, más monedas, soporte y recuperación asistida.

---

## 12. Especificación técnica (resumen)

> Nivel de detalle suficiente para empezar a implementar; se refina durante H1–H2.

### 12.1 Cuentas (PDAs)
- **`Vault`** (semillas: `"vault"`, dueño) — dueño, mint, persona de confianza (opcional), cuenta de rescate, límite diario, espera (segundos), inicio de ventana, gastado en la ventana, contadores de solicitudes, bump. Su token account (ATA) pertenece al PDA.
- **`PendingWithdrawal`** (semillas: `"wd"`, vault, id) — monto, destino, fecha de ejecución, estado.
- **`PendingConfigChange`** (semillas: `"cfg"`, vault, id) — nuevos valores, fecha de ejecución, estado.

### 12.2 Instrucciones
| Instrucción | Quién puede | Qué hace |
|---|---|---|
| `create_vault` | Dueño | Crea el baúl con reglas iniciales |
| `deposit` | Cualquiera con USDC | Transfiere al baúl |
| `withdraw_small` | Dueño | Saca hasta el límite diario restante, **solo hacia la cuenta del dueño** |
| `request_withdrawal` | Dueño | Crea solicitud con `executable_at = ahora + espera` |
| `execute_withdrawal` | Cualquiera (tras la espera) | Envía al destino ya fijado en la solicitud |
| `cancel_withdrawal` | Dueño o persona de confianza | Frena la solicitud |
| `secure_all` | Dueño o persona de confianza | Mueve todo a la **cuenta de rescate** |
| `request_config_change` | Dueño | Cambios que **aflojan** reglas, con espera |
| `apply_config_change` | Cualquiera (tras la espera) | Aplica el cambio |
| `cancel_config_change` | Dueño o persona de confianza | Cancela el cambio |
| `tighten_config` | Dueño | Cambios que **endurecen** reglas, inmediatos |

### 12.3 Invariantes (lo que los tests deben probar)
1. Ningún camino mueve fondos a un destino que no sea: (a) la cuenta del dueño, hasta el límite diario; (b) el destino de una solicitud ya vencida; o (c) la cuenta de rescate.
2. Subir el límite, bajar la espera, cambiar la cuenta de rescate o la persona de confianza **siempre** pasa por la espera.
3. Endurecer reglas (bajar límite, subir espera) es inmediato.
4. La persona de confianza **nunca** puede crear retiros ni cambiar reglas.
5. `secure_all` es **inofensivo para el dueño aunque lo active un atacante** (el destino es fijo y previo).
6. Una solicitud frenada o ya ejecutada no se puede ejecutar de nuevo.
7. Las cuentas y montos validan mint, signers y desbordes.

### 12.4 Eventos para alertas
`WithdrawalRequested`, `WithdrawalCancelled`, `WithdrawalExecuted`, `ConfigChangeRequested`, `SecureAllTriggered`. Un servicio pequeño en Node los escucha y avisa por Telegram **[por verificar]** (webhook o suscripción a logs en devnet).

### 12.5 Stack propuesto **[Supuesto]**
- Programa: Rust + Anchor, pruebas locales rápidas.
- Web: Next.js + wallet adapter.
- Alertas: bot de Telegram + servicio Node.
- Datos/estado: lo mínimo; la fuente de verdad es la cadena.
- Licencia abierta, commits en inglés (Conventional Commits).

### 12.6 Modo práctica
Devnet con USDC de prueba propio; la espera se parametriza para el demo (ej. 60 s) y la interfaz lo **rotula siempre**.

---

## 13. Guion de demo (3 min) y video

**Hilo conductor: Camila.**
1. **(0:00–0:20) Problema:** "Camila cobra en dólares digitales desde Lima. Si le roban el celular, hoy pierde todo en un minuto."
2. **(0:20–0:50) Crear baúl:** preset Equilibrado, cuenta de rescate con nombre, alertas activadas.
3. **(0:50–1:10) Retiro chico:** saca 15 USDC, sale al instante, recibo.
4. **(1:10–1:50) El "ladrón":** pide un retiro grande → queda en espera; llega la alerta; intenta subir el límite → también espera.
5. **(1:50–2:20) Camila reacciona:** **Frenar** desde otro dispositivo y/o **Poner todo a salvo**; recibo con prueba pública.
6. **(2:20–2:40) "Llevar a soles"** (vista previa rotulada) y mensaje sobre rampas.
7. **(2:40–3:00) Cierre:** qué es Awanta, qué NO hace, código abierto y siguiente paso.

**Reglas del video:** menos de 3 min (estricto), demo real, ensayado 3 veces, grabado con la última versión estable. Si H6 llega, un segundo recorrido corto con Don Julio.

---

## 14. Clasificación y requisitos de la hackathon

**Requisitos mínimos del track principal (checklist)**
- [ ] Open source, repo público con README e instrucciones.
- [ ] Programa Solana único en Rust, **desplegado al menos en devnet**.
- [ ] **Dirección del programa en el README.**
- [ ] Video demo **< 3 min**, demo real + demo en vivo.
- [ ] Nombre, one-liner (≤ 120 caracteres), descripción (≤ 300 palabras), tech stack.
- [ ] Indicar si se construyó antes o durante la hackathon (todo se construye durante).
- [ ] Envío antes del cierre (~02:00 del domingo, hora Lima; confirmar con el contador del panel).

**Cómo se juzga:** Etapa 1 filtra al top 100; Etapa 2 revisa código, founder-market fit y demo en vivo. Señales: claridad del producto, impacto real, calidad del demo, despliegue, calidad del repo, profundidad de uso de Solana.

**Lectura GENERAL**
- Apunta a **Best App Overall**.
- Patrón de ediciones anteriores: el programa hace trabajo real (retiene, aplica reglas antes de pagar, deja registros), se explica en una frase y el demo funciona de punta a punta.
- Expectativa honesta: top 100 probable si está pulido; top 30 plausible; top 3 posible pero no lo más probable (depende de la nitidez del demo).
- No postular a partners (Pollar, ElevenLabs, Firecrawl, Byte, Solana Mobile) salvo integración real y verificada.

**Lectura PERÚ (Local Track, top 1, 500 USDC)**
- Ángulo creíble: gente que cobra en dólares digitales en Lima y teme el robo de celulares o las transferencias bajo presión.
- **[Por verificar]** cualquier cifra de robo de celulares o estafas (INEI/PNP) antes de citarla.
- El producto es universal; el relato local es el gancho del pitch.

**FAQ para el jurado**
- *"¿Y si ya usas Squads?"* → ver sección 4 (verificar qué hace cada alternativa antes de afirmar).
- *"¿Por qué on-chain?"* → porque las reglas se cumplen aunque roben la llave; ningún servidor puede saltárselas.
- *"¿Qué protege y qué no?"* → solo lo que está dentro del baúl; lo del límite diario puede perderse; las alertas deben revisarse.
- *"¿Y el fiat?"* → vista previa; Awanta se pone delante de las rampas, no las reemplaza.

---

## 15. Métricas de éxito

**Hackathon (verificables)**
- Programa desplegado y verificable en devnet.
- Demo de punta a punta sin fallas, ensayada 3 veces.
- Una persona ajena entiende el producto en 30 s.
- Baúl creado en < 3 min por alguien nuevo.

**Producto (hipótesis a validar, no objetivos probados)**
- % de usuarios que activan alertas antes de depositar.
- Tiempo medio para crear el baúl.
- % de retiros grandes que se completan vs. se frenan.
- Retención a 30 días del baúl con saldo.
- Satisfacción sobre "me siento tranquilo con mi plata" (encuesta corta).

---

## 16. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Cuenta de rescate mal elegida (en el mismo celular, dirección mal pegada, destino que no acepta el token) | Pérdida de fondos | Validar formato, nombre obligatorio, advertir "que no esté en este celular", **envío de prueba de 1 USDC** |
| Alertas que no llegan | La espera pierde sentido | Exigir canal activo antes de crear el baúl; alerta de prueba en el onboarding; plan B en pantalla |
| Fricción en uso legítimo (necesita pagar hoy) | Abandono | Presets razonables, mostrar hora exacta de salida, la wallet de gasto sigue para lo urgente |
| Demo en vivo falla (red, listener, wallet) | Mala puntuación | Video de respaldo, ensayo ×3, datos precargados, plan B por pantalla |
| "Ya existe algo igual" | Menor diferenciación | Verificar alternativas, posicionar en "una sola persona + lenguaje no técnico + espera y rescate" |
| Programa sin auditoría | Riesgo real con dinero real | Solo devnet, decirlo en README, no promesas de seguridad |
| Alcance excesivo | No terminar | Hitos incrementales; H0–H5 como compromiso, H6–H7 como ambición |
| Dependencia de proveedor en login social | Contradice "no custodial" | Mensaje honesto, Phantom como camino principal en el demo |
| Nombre / marca con conflicto | Confusión | Búsqueda de marca y dominio, prueba con usuarios |

**Qué NO hacer:** passkeys, integrar Pollar sin confirmar, rampas reales, modo oscuro, app nativa, prometer "seguro/garantizado".

---

## 17. Preguntas abiertas y checklist final

**Decisiones pendientes**
- [ ] Tamaño del equipo y quién hace qué (programa / web / alertas / video).
- [ ] ¿Alguien del equipo ya usó Anchor? (define riesgo de H1–H2).
- [ ] Tagline final (sección 6).
- [ ] ¿"Awanta" como sustantivo de la espera en la UI? (sección 2.4).
- [ ] ¿Se intenta H6 (correo) o se prioriza pulir y video?
- [ ] Verificar disponibilidad del nombre/dominio.

**Checklist de entrega (sábado noche)**
- [ ] Programa desplegado, dirección en el README.
- [ ] App funcionando contra devnet, enlace en vivo.
- [ ] Alerta de Telegram probada en vivo.
- [ ] README con: qué es, qué puede y qué NO puede hacer, arquitectura, cómo correr, qué se construyó durante la hackathon.
- [ ] Video < 3 min grabado con la versión estable.
- [ ] Formulario completo (nombre, one-liner, descripción, stack, enlaces, equipo).
- [ ] Envío realizado con ≥ 1 h de margen.

---

### Apéndice A — Frases listas
- *"Listo, tu baúl está creado."*
- *"Nadie, ni nosotros, puede mover tu plata sin pasar por estas reglas."*
- *"¿No fuiste tú? Frénalo aquí."*
- *"Tu plata sigue siendo tuya: solo cambió de lugar."*
- *"Tu plata espera 24 h para cuidarte."*
- *"Respira. Tu plata sigue siendo tuya."*

### Apéndice B — Fuentes internas de este documento
Reglas y criterios de la hackathon leídos del panel de Dev3Pack (27 nov 2026); patrones de ganadores de la edición de mayo 2026 (recopilación de terceros a partir del hilo oficial); análisis de ideas, de UX y de confianza hechos durante la planificación. Los datos marcados **[Por verificar]** no están confirmados.
