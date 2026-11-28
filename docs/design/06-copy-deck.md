# 06 · Copy deck

Español peruano claro, tuteo. Verbos propios: **guardar, esperar, frenar, poner a salvo, confirmar**. Claves en formato `pantalla.elemento` para usar directo en `app/src/copy/es-PE.ts`.

**Variables:** `{monto}`, `{destino}` (nombre), `{ult4}` (últimos 4), `{fecha}`, `{hora}`, `{restante}`, `{limite}`, `{espera}`, `{persona}`.

## 1. Global

| Clave | Texto | Contexto |
|---|---|---|
| `global.practica.chip` | Modo práctica | Chip fijo en la barra superior (devnet) |
| `global.practica.hoja` | Estás en Modo práctica: usas dinero de prueba, no dólares reales. Aquí la espera dura 60 s para que veas cómo funciona. | Al tocar el chip |
| `global.practica.espera` | Modo práctica: aquí la espera dura 60 s. | Bajo cuentas regresivas |
| `global.preview.banda` | VISTA PREVIA · No conectado a ningún exchange | Banda fija en P7 |
| `global.preview.ejemplo` | (ejemplo) | Junto a todo valor simulado |
| `global.usdc.primera` | dólares digitales (USDC) | Primera mención en cada pantalla |
| `global.costo` | Costo de la operación: menos de 1 centavo. | Bajo botones que crean un movimiento |
| `global.confirmar_app` | Confirma en tu app de pagos… | Esperando la firma |
| `global.atras` | Atrás | Navegación |
| `global.mi_baul` | Mi baúl | Barra / volver |
| `global.reintentar` | Intentar de nuevo | Errores |
| `global.detalle_soporte` | Detalle para soporte | Plegable con error técnico |
| `global.nunca_mueve` | Awanta nunca puede mover tu plata. | Pie de confianza |
| `global.codigo_abierto` | Código abierto | Pie de confianza |
| `global.que_no_hace.link` | Qué puede y qué NO puede hacer Awanta | Enlace en P1 y en el menú |

## 2. Qué puede y qué NO puede hacer Awanta (H5)

| Clave | Texto | Contexto |
|---|---|---|
| `limites.titulo` | Qué puede y qué NO puede hacer Awanta | Título |
| `limites.puede.1` | Hacer que los retiros grandes esperen, para que tengas tiempo de frenarlos. | Lista «puede» |
| `limites.puede.2` | Mandar todo a tu cuenta de rescate si algo huele mal. | |
| `limites.puede.3` | Avisarte cuando algo se mueve. | |
| `limites.no.1` | No protege lo que tienes fuera de tu baúl. | Lista «no puede» |
| `limites.no.2` | Lo que sale al instante (hasta tu límite del día) se puede perder si alguien entra a tu cuenta. | |
| `limites.no.3` | Si no miras tus avisos, la espera no te sirve. | |
| `limites.no.4` | No cambia dinero a soles ni es un banco. | |
| `limites.no.5` | Las reglas de tu baúl aún no tienen auditoría externa. Por eso hoy solo funciona en Modo práctica. | |

## 3. Onboarding

| Clave | Texto | Contexto |
|---|---|---|
| `p1.titulo` | Tu app de pagos es para gastar. Awanta es para guardar. | P1 titular |
| `p1.sub` | Los retiros grandes esperan. Si no fuiste tú, los frenas. | P1 subtítulo |
| `p1.paso1` | Guardas tus dólares digitales (USDC) en tu baúl. | Cómo funciona |
| `p1.paso2` | Lo pequeño sale al instante. Lo grande espera. | |
| `p1.paso3` | ¿No fuiste tú? Lo frenas, o pones todo a salvo. | |
| `p1.cta_crear` | Crear mi baúl | Primario |
| `p1.cta_probar` | Probar sin dinero | Secundario |
| `p1.cta_entrar` | Entrar a mi baúl | Si ya tiene baúl |
| `p1.pie` | Código abierto · Awanta nunca puede mover tu plata. | Pie |
| `onb.progreso` | Paso {n} de 6 | Barra de progreso |
| `o2.titulo` | Conecta tu app de pagos | |
| `o2.cuerpo` | Tu app de pagos (por ejemplo, Phantom) es para gastar. Awanta solo te pedirá confirmar lo que tú hagas. | |
| `o2.check1` | Awanta nunca puede mover tu plata. | |
| `o2.check2` | Puedes desconectarte cuando quieras. | |
| `o2.cta` | Conectar Phantom | |
| `o2.sin_app` | ¿No tienes Phantom? Así se instala | Enlace |
| `o2.cargando` | Esperando que confirmes en Phantom… | |
| `o2.rechazado` | No pasa nada. Cuando quieras, vuelve a intentarlo. | Rechazó la conexión |
| `o2.red` | Tu app de pagos está en otra red. Cambia a Devnet en Phantom para usar el Modo práctica. | Red equivocada (único lugar donde aparece «Devnet», porque es el nombre que muestra Phantom) |
| `o2.ok` | Conectada · …{ult4} | |
| `o3.titulo` | ¿Cuánto puede salir al instante? | |
| `o3.cuerpo` | Lo grande espera. Así, si alguien entra a tu cuenta, no puede llevarse todo de golpe. | |
| `o3.tranquilo` | Tranquilo · hasta 100 USDC por día · espera 12 h | Tarjeta |
| `o3.equilibrado` | Equilibrado · hasta 30 USDC por día · espera 24 h | Tarjeta |
| `o3.estricto` | Estricto · hasta 10 USDC por día · espera 72 h | Tarjeta |
| `o3.recomendado` | Recomendado | Chip |
| `o3.peor_caso` | Con {preset}, si alguien entra a tu cuenta, arriesga como máx. {limite} USDC al día. | Línea dinámica |
| `o3.asimetria` | Cambiar estas reglas para hacerlas más flojas también espera. Así nadie puede subir tu límite a escondidas. | Siempre bajo presets |
| `o3.simple.tranquilo` | Sale más, espera medio día | Modo simple |
| `o3.simple.equilibrado` | Sale poco, espera 1 día | Modo simple |
| `o3.simple.estricto` | Sale muy poco, espera 3 días | Modo simple |
| `o4.titulo` | ¿A dónde va tu plata si algo sale mal? | |
| `o4.cuerpo` | Elige una cuenta que NO esté en este celular. Por ejemplo, tu cuenta de Binance o la de un familiar de confianza. | |
| `o4.nombre.label` | Nombre de la cuenta | |
| `o4.nombre.ayuda` | Ej.: «Mi Binance», «Cuenta de mi hermana» | |
| `o4.dir.label` | Dirección de la cuenta | |
| `o4.pegar` | Pegar | |
| `o4.qr` | Escanear código QR | aria-label |
| `o4.valido` | Formato válido · termina en …{ult4} | |
| `o4.check_celular` | Esta cuenta no está en este celular | Casilla obligatoria |
| `o4.fijo` | Cuando crees tu baúl, este destino queda fijo. Cambiarlo también espera. | |
| `o4.ayuda_link` | ¿Dónde encuentro la dirección de mi Binance? | |
| `o4.prueba` | Hacer envío de prueba de 1 USDC | Opcional |
| `o4.err.formato` | Esa dirección no parece de Solana. Revisa que la copiaste completa. | Error |
| `o4.err.misma` | Esta es la misma cuenta que usas para gastar. Si te roban el celular, también la tendrían. Elige otra. | Error |
| `o4.err.nombre` | Ponle un nombre que reconozcas, como «Mi Binance». | Error |
| `o5.titulo` | ¿Alguien más puede frenar por ti? | |
| `o5.opcional` | Opcional | |
| `o5.cuerpo` | Tu persona de confianza recibe los avisos y puede frenar un retiro o poner todo a salvo. Nunca puede sacar plata ni cambiar tus reglas. | |
| `o5.cta` | Agregar a {persona} | |
| `o5.saltar` | Ahora no | |
| `o6.titulo` | Te avisamos si algo se mueve | |
| `o6.cuerpo` | Si alguien pide sacar plata grande, te llega un mensaje con la hora exacta y un botón para frenarlo. | |
| `o6.paso1` | Abre nuestro bot en Telegram | |
| `o6.cta` | Abrir Telegram | |
| `o6.paso2` | Toca «Iniciar». Te mandaremos un mensaje de prueba. | |
| `o6.esperando` | Esperando tu mensaje de prueba… | |
| `o6.ok` | Te llegó. Así se verán tus avisos. | Éxito |
| `o6.err` | Todavía no nos llega. Revisa que tocaste «Iniciar» en el bot. | Error |
| `o6.planb` | Seguir con avisos en pantalla | Tras 2 intentos |
| `o6.planb.nota` | Solo te avisaremos cuando abras Awanta. Te recomendamos activar Telegram después. | |
| `o7.titulo` | Revisa tu baúl | |
| `o7.instante` | Sale al instante | Etiqueta |
| `o7.espera` | Lo grande espera | |
| `o7.rescate` | Cuenta de rescate | |
| `o7.confianza` | Persona de confianza | |
| `o7.alertas` | Alertas | |
| `o7.reglas` | Nadie, ni nosotros, puede mover tu plata sin pasar por estas reglas. | |
| `o7.cta` | Crear mi baúl | |
| `o7.cargando` | Creando tu baúl… | |
| `o7.ok` | Listo, tu baúl está creado. | |
| `o7.err` | No se pudo crear tu baúl. Tu plata no se movió. | |
| `o8.titulo` | ¿Cuánto quieres guardar? | |
| `o8.tienes` | Tienes {monto} USDC en tu app de pagos. | |
| `o8.chip_resto` | Todo menos 200 | |
| `o8.quedan` | Te quedan {monto} USDC para gastar. | |
| `o8.cta` | Guardar en mi baúl | |

## 4. P3 · Panel

| Clave | Texto | Contexto |
|---|---|---|
| `p3.saldo.label` | En tu baúl | |
| `p3.saldo.sub` | dólares digitales · Preset {preset} | |
| `p3.hoy.label` | Puedes sacar hoy | |
| `p3.espera.label` | Lo grande espera | |
| `p3.peor_caso` | Si alguien entra a tu cuenta, arriesga como máx. {limite} USDC hoy. Lo demás espera y lo puedes frenar. | Siempre visible |
| `p3.pendiente` | {monto} USDC en espera · Sale en {restante} | Tarjeta ámbar |
| `p3.pendiente.ver` | Ver | |
| `p3.alertas.ok` | Alertas activas · Te avisamos por Telegram | |
| `p3.alertas.off` | Sin alertas, la espera no te sirve. | Estado ámbar |
| `p3.alertas.activar` | Activar | |
| `p3.confianza` | Persona de confianza: {persona} · Solo puede frenar, nunca sacar | |
| `p3.rescate` | Cuenta de rescate: {destino} · …{ult4} · fija desde el {fecha} | |
| `p3.recibir` | Recibir | Acción |
| `p3.sacar` | Sacar | Acción |
| `p3.soles` | Llevar a soles | Acción (con chip Vista previa) |
| `p3.a_salvo` | Poner todo a salvo | Frenar suave |
| `p3.vacio` | Tu baúl está listo. Guarda tu primera plata para empezar. | Estado vacío |
| `p3.vacio.cta` | Guardar plata | |
| `p3.err.red` | No pudimos actualizar tu saldo. Lo que ves es de las {hora}. | Error |
| `p3.limite_usado` | Hoy ya sacaste tus {limite} USDC. Mañana a las {hora} vuelves a tener {limite}. Lo que saques ahora espera {espera}. | |
| `p3.cambio_pend` | Se pidió subir tu límite a {limite} USDC. Se aplica el {fecha}, {hora}. | Cambio de reglas pendiente |
| `p3.cambio_pend.frenar` | Frenar cambio | |
| `p3.simple.saldo` | Tienes {monto} dólares digitales | Modo simple |

## 5. Sacar

| Clave | Texto | Contexto |
|---|---|---|
| `sacar.titulo` | ¿Cuánto quieres sacar? | |
| `sacar.disponible` | Hoy puedes sacar al instante hasta {limite} USDC. | |
| `sacar.instante` | Sale al instante a tu app de pagos (…{ult4}). | |
| `sacar.cta_instante` | Sacar {monto} USDC | |
| `sacar.destino` | ¿A dónde? | |
| `sacar.otra` | Otra cuenta | |
| `sacar.espera` | Este retiro espera {espera}. Sale el {fecha}, {hora}. Mientras espera, puedes frenarlo. | Antes de confirmar |
| `sacar.cta_pedir` | Pedir retiro | |
| `sacar.dividir` | ¿Prefieres sacar {limite} ahora y pedir el resto? | |
| `sacar.urgente` | ¿Lo necesitas ya? Lo que tienes en tu app de pagos sigue disponible para gastar. | |
| `sacar.simple.confirma` | Vas a sacar {monto_letras} a {destino}. Sale el {fecha} a las {hora}. | Modo simple |

## 6. P4 · Retiro en espera

| Clave | Texto | Contexto |
|---|---|---|
| `p4.chip` | Retiro en espera | |
| `p4.destino` | a {destino} (…{ult4}) | |
| `p4.sale_en` | Sale en | |
| `p4.hora` | {dia} {fecha}, {hora} | Ej.: Domingo 29 nov, 6:00 p. m. |
| `p4.calma` | Mientras espera, tu plata sigue en tu baúl. Puedes frenarlo cuando quieras. | |
| `p4.frenar` | No fui yo, frenar | Frenar sólido |
| `p4.fui_yo` | Fui yo, todo bien | Secundario |
| `p4.fui_yo.nota` | «Fui yo» no lo acelera: saldrá a la hora indicada. | |
| `p4.a_salvo.link` | ¿Algo más raro? Poner todo a salvo | |
| `p4.conf.titulo` | ¿Frenar este retiro? | Hoja |
| `p4.conf.cuerpo` | Los {monto} USDC se quedan en tu baúl. | |
| `p4.conf.si` | Sí, frenar | |
| `p4.conf.volver` | Volver | |
| `p4.frenando` | Frenando… | |
| `p4.err` | No se pudo frenar todavía. Tu plata sigue en tu baúl y faltan {restante}. | Error |
| `p4.sin_red` | Estás sin conexión. Mientras tanto, el retiro sigue esperando: no sale antes del {fecha}, {hora}. | |
| `p4.listo_salir` | Ya puede salir. | |
| `p4.enviar` | Enviar ahora | |
| `p4.frenado` | Frenado por {quien} · {hora} | |
| `p4.enviado` | Enviado | |
| `p4.post_frenar` | Si no fuiste tú, alguien podría tener acceso a tu app de pagos. ¿Quieres poner todo a salvo? | Tras frenar |
| `p4.simple.fui_yo` | Sí fui yo | Modo simple |

## 7. P5 · Poner todo a salvo

| Clave | Texto | Contexto |
|---|---|---|
| `p5.titulo` | Respira. Tu plata sigue siendo tuya. | |
| `p5.solo_frenar` | ¿Solo quieres frenar un retiro? | |
| `p5.solo_frenar.cta` | Frenar este retiro | |
| `p5.separador` | o, si algo huele mal | |
| `p5.destino.sub` | Tu cuenta de rescate · elegida el {fecha} | |
| `p5.destino.texto` | Todo irá a «{destino}» (…{ult4}), la cuenta que elegiste el {fecha}. Nadie puede cambiar este destino ahora. | |
| `p5.monto` | Se moverán {monto} USDC | |
| `p5.hold` | Poner todo a salvo | Botón (línea 1) |
| `p5.hold.sub` | mantén presionado 3 s | Botón (línea 2) |
| `p5.hold.ayuda` | Si sueltas antes, no pasa nada. | |
| `p5.hold.aria` | Mantén presionado 3 segundos. Si sueltas antes, no pasa nada. | aria-describedby |
| `p5.hold.cuenta` | Sigue presionando… {n} | Mientras presiona |
| `p5.hold.solto` | Soltaste antes. No se movió nada. | |
| `p5.hold.alt` | ¿Te cuesta mantenerlo? Confírmalo en dos pasos | Accesibilidad motora |
| `p5.alt.si` | Sí, poner todo a salvo | |
| `p5.otra_persona.link` | ¿Y si lo toca otra persona? | |
| `p5.otra_persona.texto` | Igual todo iría a tu cuenta de rescate. Nadie puede cambiar ese destino de golpe. | |
| `p5.enviando` | Poniendo todo a salvo… | |
| `p5.enviando.confianza` | {persona} está poniendo todo a salvo… | |
| `p5.ok` | Listo. {monto} USDC llegaron a {destino}. | |
| `p5.ok.sub` | Tu plata sigue siendo tuya: solo cambió de lugar. | |
| `p5.ok.recibo` | Ver recibo | |
| `p5.ahora.titulo` | Qué hacer ahora | |
| `p5.ahora.1` | Cambia la contraseña de tu app de pagos. | |
| `p5.ahora.2` | Revisa los enlaces que confirmaste hace poco. | |
| `p5.ahora.3` | Cuando estés listo, crea un baúl nuevo. | |
| `p5.err` | Todavía no se movió. Tu plata sigue en tu baúl y los retiros siguen esperando. | Error |
| `p5.err.costo` | Tu app de pagos necesita un poquito de SOL para el costo de la operación (menos de 1 centavo). | Error por falta de SOL. Única mención de «SOL», imprescindible para que la persona pueda resolverlo |
| `p5.vacio` | Tu baúl no tiene plata ahora. No hay nada que poner a salvo. | |

## 8. P6 · Recibo

| Clave | Texto | Contexto |
|---|---|---|
| `p6.sello` | Modo práctica · dinero de prueba | Cabecera |
| `p6.tipo.frenado` | Retiro frenado | Título |
| `p6.tipo.enviado` | Enviado | |
| `p6.tipo.guardado` | Guardado en tu baúl | |
| `p6.tipo.a_salvo` | Todo a salvo | |
| `p6.tipo.regla` | Regla cambiada | |
| `p6.iba_a` | Iba a | |
| `p6.pedido` | Pedido | |
| `p6.frenado` | Frenado | |
| `p6.quien` | Lo frenó | |
| `p6.quien.tu` | Tú ({nombre}) | |
| `p6.codigo` | Código de recibo | |
| `p6.copiar` | Copiar | |
| `p6.copiado` | Copiado | |
| `p6.compartir` | Compartir recibo | |
| `p6.prueba` | Ver prueba pública | Enlace al verificador público |
| `p6.prueba.nota` | Esto queda en un registro público que nadie puede borrar. Se ve técnico; no tienes que entenderlo, es tu prueba. | |
| `p6.compartir.texto` | Frené un retiro de {monto} USDC en mi baúl Awanta. Prueba: {url} | Texto compartido |
| `p6.cargando` | Preparando tu recibo… | |
| `p6.err` | Tu movimiento sí quedó registrado, pero no pudimos armar el recibo. | |
| `p6.publico.pie` | Recibo de Awanta · Modo práctica | Vista pública |

## 9. P7 · Llevar a soles

| Clave | Texto | Contexto |
|---|---|---|
| `p7.titulo` | Llevar a soles | |
| `p7.cuerpo` | Awanta no cambia dinero. Manda tus dólares digitales a tu cuenta de exchange y ahí los vendes por soles. | |
| `p7.paso1` | Sacas de tu baúl a «{destino}». Si es más de {limite} USDC, espera {espera}. Nadie te apura. | |
| `p7.paso2` | En tu exchange, vendes por soles. | |
| `p7.paso3` | Recibes en tu banco, Yape o Plin. | |
| `p7.monto` | ¿Cuánto quieres llevar? | |
| `p7.tc` | 1 USDC ≈ S/ 3.50 (ejemplo). No es un precio real. | |
| `p7.cta` | Ver cómo sería | No ejecuta nada |

## 10. Alertas (en app y Telegram)

| Clave | Texto | Contexto |
|---|---|---|
| `alerta.retiro` | Se pidió sacar {monto} USDC a «{destino}» (…{ult4}). Sale el {fecha} a las {hora}. ¿No fuiste tú? Frénalo aquí. | App y Telegram |
| `alerta.retiro.frenar` | No fui yo, frenar | Botón |
| `alerta.cambio` | Se pidió cambiar las reglas de tu baúl: {cambio}. Se aplica el {fecha} a las {hora}. ¿No fuiste tú? Frénalo aquí. | |
| `alerta.a_salvo` | Se puso todo a salvo: {monto} USDC van a «{destino}» (…{ult4}). | |
| `alerta.frenado` | Retiro frenado. Tu plata sigue en tu baúl. | |
| `alerta.prueba` | Hola, soy Awanta. Así te avisaré si algo se mueve en tu baúl. | Mensaje de prueba |
| `alerta.red` | No pudimos conectar con la red. Tu plata no se movió. | Info |
| `alerta.confianza` | {nombre} te eligió como persona de confianza. Puedes frenar sus retiros, nunca sacar su plata. | Telegram a la persona de confianza |

## 11. Revisión de vocabulario prohibido

Búsqueda hecha sobre este documento y sobre `04-screens.md`/`preview.html` (solo en textos de UI; los nombres técnicos dentro de notas para el equipo no cuentan):

| Prohibido | ¿Aparece en UI? | Reemplazo usado |
|---|---|---|
| wallet / billetera | No | tu app de pagos |
| vault / cofre | No | tu baúl |
| smart contract / programa / on-chain | No | las reglas de tu baúl / registro público |
| timelock / delay | No | espera / lo grande espera |
| emergency / recovery | No | cuenta de rescate |
| guardian | No | persona de confianza |
| panic / pánico / emergencia | No | Poner todo a salvo |
| cancel / cancelar retiro | No | Frenar |
| firmar / sign | No | confirmar |
| transaction / tx hash | No | movimiento / código de recibo |
| explorer | No | verificador público / prueba pública |
| gas / fee / comisión | No | costo de la operación (menos de 1 centavo) |
| devnet | **Solo en `o2.red`**, porque es el texto que la persona ve en Phantom y debe reconocerlo. **[Requiere confirmación]** | Modo práctica |
| seed phrase / frase semilla | No | — |
| seguro / garantizado / 100 % | No. Se revisaron «¿Y si lo toca otra persona?» y los textos de P5, que evitan «seguro» | — |
| SOL | **Solo en `p5.err.costo`** (indispensable para resolver el error) | — |
