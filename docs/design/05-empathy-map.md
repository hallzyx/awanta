# 05 · Mapa de empatía y recorrido emocional

> Personas = **hipótesis de trabajo** (PRD §5), no son resultados de investigación. Validar con 3 a 5 personas reales. Nada de lo que sigue son datos de mercado; las frases entre comillas son **supuestas**, escritas para guiar el diseño.

## 1. Camila, 27, diseñadora freelance (Lima): persona principal

### Mapa de empatía
| | |
|---|---|
| **Piensa** | «Tengo casi todo en la misma app con la que firmo cosas, y eso está mal.» «Lo cripto es para gente técnica; yo solo cobro.» «Si me roban el celular en la combi, chau ahorros.» |
| **Siente** | Ansiedad de fondo (el caso de su conocida). Vergüenza de preguntar «¿qué es una seed phrase?». Orgullo de cobrar en dólares. Desconfianza ante apps nuevas. |
| **Ve** | Historias de wallets vaciadas. Apps cripto oscuras y con neón. Phantom, que usa sin entender del todo. |
| **Oye** | «Usa una hardware wallet» (caro, engorroso). «Pásalo a un exchange» (deja de ser suyo). |
| **Dice / hace** | Firma rápido para no perder clientes. Deja ~200 USDC para gastos. Compara con Yape: «¿por qué no puede ser así de fácil?». |
| **Dolores** | Exposición total, jerga, miedo a equivocarse sin marcha atrás. |
| **Ganancias** | Seguir siendo dueña, tener tiempo para reaccionar, entender sin estudiar. |

### Recorrido emocional (curva)
```
Emoción
 +2 |                          ●recibo 20     ●"llegó el aviso"     ●recibo frenado
 +1 |      ●bienvenida   ●preset                         ●frena
  0 |---●descubre--------------------------------------------------------------
 -1 |              ●conectar     ●(espera 24 h      ●"¿me robaron?"
 -2 |                    ●cuenta de rescate   cuando necesita pagar)
     descubre  P1  O2  O3  O4  O6  O8  sacar20  pide1000  alerta  P4  P6
```

| Momento | Qué siente | Qué hace el diseño |
|---|---|---|
| Descubre Awanta | Curiosidad con sospecha | P1 en 5 s, sin jerga, con «Probar sin dinero» y «Awanta nunca puede mover tu plata». |
| Conectar Phantom | Desconfianza («¿me van a vaciar?») | Lista de lo que Awanta **no** puede hacer, justo antes del botón. Si rechaza, no pasa nada. |
| **Cuenta de rescate** | **Ansiedad máxima del onboarding.** Vergüenza de no saber qué es una dirección. Miedo a equivocarse | Nombre primero; «Pegar» y QR; últimos 4 resaltados; ayuda «¿Dónde encuentro…?»; aviso si es la misma cuenta del celular; casilla «no está en este celular». |
| Alertas | Fastidio leve («otro paso») | Mensaje de prueba inmediato: ver su primer aviso le da sentido al paso. |
| Primer retiro chico (20 USDC) | Prueba de fuego | Sale al instante y aparece un recibo tipo comprobante. **Primer momento de confianza.** |
| Pide 1,000 USDC | Sorpresa / fricción | La espera se anuncia **antes** de confirmar, con la hora exacta. Recordatorio de que su app de pagos sigue disponible para lo urgente. |
| Le llega el aviso | Alivio: «funciona» | El mensaje dice qué, a dónde y cuándo, con un enlace para frenar. |
| **Aviso que NO fue ella** | **Pico de miedo** | P4: destino con nombre, «hay tiempo», un botón «No fui yo, frenar». Nada rojo excepto la acción. |
| Frena | Control | Confirmación ligera y recibo «Retiro frenado». Ofrecemos «Poner todo a salvo» **sin presión**. |

### Riesgos de abandono y mitigaciones
| Riesgo | Señal | Mitigación de diseño |
|---|---|---|
| Necesita pagar algo urgente y la espera la frustra | Abandona el flujo «Sacar» | Avisar antes de confirmar; ofrecer sacar ahora lo disponible y pedir el resto; recordar que su app de pagos sigue para gastar; preset «Tranquilo» si su ritmo es de montos medianos. |
| Se traba en la cuenta de rescate | Pasa > 90 s en O4 | Ayuda contextual por exchange; permitir **guardar y seguir después** (el baúl no se crea sin rescate, pero no se pierde lo avanzado). **[Por confirmar** si entra en H3**]** |
| No le llegan las alertas | Desconfía de todo el sistema | Mensaje de prueba obligatorio; plan B en pantalla; estado de alertas siempre visible en P3. |
| «Esto parece estafa» | Sale en P1 | Código abierto visible, «qué NO hace Awanta», sin promesas de «seguro», estética que no imita exchanges. |
| No entiende «USDC» / «Solana» | Duda en O8 | «dólares digitales (USDC)» en la primera mención; «Solana» solo en ayudas. |

## 2. Don Julio, 52, ferretería: persona secundaria (Modo simple, H6)

### Mapa de empatía
| | |
|---|---|
| **Piensa** | «Esto del dólar digital me lo armó mi sobrino; yo no sé moverle.» «¿Y si el chico de la tienda agarra el celular?» |
| **Siente** | Miedo a quedar en ridículo y a «apretar algo» sin querer. Responsabilidad con el negocio. Confía en su contador. |
| **Ve** | Pantallas con letra chica y muchas opciones. Yape, que sí usa. |
| **Oye** | Noticias de estafas por teléfono y presión («firme rápido o pierde el pedido»). |
| **Dice / hace** | Pide ayuda para todo lo nuevo. Lee despacio. Prefiere llamar antes que escribir. |
| **Dolores** | Letra chica, jerga, decisiones técnicas, sentir que «no es para él». |
| **Ganancias** | Una sola pantalla clara, alguien de confianza (su contador) que puede frenar, confirmaciones en palabras. |

### Recorrido emocional
| Momento | Qué siente | Qué hace el diseño |
|---|---|---|
| Entra con correo | Alivio: «no tengo que instalar nada» | Botón «Entrar con mi correo», sin extensiones. Mensaje honesto: «Tu acceso se recupera con tu correo». |
| Elige preset | Duda | Modo simple: frases («Sale poco, espera 3 días») en vez de números. Estricto preseleccionado para su perfil. **[Por confirmar]** |
| Agrega al contador | Tranquilidad compartida | «Tu contador podrá **frenar**, nunca sacar.» en 22 px y negrita. |
| **Alguien usa su celular para «mover algo»** | **Pico de miedo y enojo** | Aviso a él **y** al contador. P4 en Modo simple con un botón de 64 px «No fui yo, frenar». |
| Confirma un retiro propio | Miedo a equivocarse de monto | Monto en letras: «ochocientos dólares», con el nombre del destino. |

### Riesgos de abandono
| Riesgo | Mitigación |
|---|---|
| No tiene Phantom (H6 no llega) | Modo simple sigue con Phantom y lo instala con ayuda; se documenta como siguiente paso. |
| Toca algo sin querer | Una decisión por pantalla; «Poner todo a salvo» con 3 s de hold; botones separados ≥ 12 px. |
| Se siente tonto | Cero jerga; ayuda con «¿Qué significa esto?» en cada término; nunca «error del usuario». |
| Depende del proveedor del correo | Se lo decimos tal cual; no prometemos «100 % descentralizado». |

## 3. Los 5 momentos de mayor ansiedad (y la respuesta de diseño)

| # | Momento | Pantalla | Respuesta |
|---|---|---|---|
| 1 | «¿Me robaron?» (aviso de retiro que no hizo) | P4 | Destino con nombre + tiempo restante + un solo botón para frenar; el rojo solo en la acción. |
| 2 | «Algo huele mal, quiero sacarlo todo» | P5 | «Respira»; opción menor primero; destino fijo con fecha; hold de 3 s; «tu plata sigue siendo tuya». |
| 3 | «¿Y si pongo mal la dirección?» | O4 | Nombre obligatorio, validación, últimos 4 visibles, aviso si es el mismo celular, envío de prueba de 1 USDC. |
| 4 | «Necesito la plata YA y no sale» | Sacar | Hora exacta antes de confirmar, retiro instantáneo de lo disponible, la app de pagos para lo urgente. |
| 5 | «¿Pasó o no pasó?» | P6 | Recibo inmediato, con nombre, hora y código; prueba pública opcional. |

## 4. Reglas de calma para errores (todas las pantallas)
1. **Primero, el estado de la plata** («Tu plata no se movió» / «sigue en tu baúl»). Luego, qué pasó. Luego, qué hacer.
2. Sin signos de exclamación, sin mayúsculas sostenidas y sin rojo en el texto.
3. Nunca culpar: «No pudimos…» en vez de «Ingresaste mal…».
4. Siempre una acción («Intentar de nuevo», «Ver qué pasó»).
5. Lo técnico, plegado: «Detalle para soporte ▸».
