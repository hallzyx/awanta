// Copy de la landing (/). Mismo vocabulario oficial que la app (PRD §2.4).
// Nunca "seguro", "garantizado" ni "100 %".

export const REPO_URL = "https://github.com/hallzyx/awanta";

export const landing = {
  ribbon: "Modo práctica · Hoy Awanta funciona solo con dinero de prueba.",
  ribbonCorto: "Modo práctica · solo dinero de prueba.",
  ribbonLink: "Qué significa",
  nav: [
    { href: "#sabado", label: "Cómo funciona" },
    { href: "#que-no-hace", label: "Qué NO hace" },
    { href: "#preguntas", label: "Preguntas" },
  ],
  ctaProbar: "Probar sin dinero",
  ctaCrear: "Crear mi baúl",
  /** El tagline pasa a metadatos, OG y pie (lugar secundario). */
  tagline: "Tu plata, con freno de mano.",
  hero: {
    titulo: "Aguanta. Espérate un toque.",
    tituloB: "Lo grande no sale de golpe.",
    lead: "Tu app de pagos es para gastar; Awanta es para guardar. Los retiros grandes esperan, y si no fuiste tú, los frenas. Awanta nunca puede mover tu plata.",
  },
  pruebalo: {
    titulo: "Pruébalo: cada «a» es una hora de espera",
    chip: "Ejemplo · sin dinero",
    monto: "¿Cuánto quieres sacar?",
    preset: "¿Qué tan estricto es tu baúl?",
    contexto: "Como si lo pidieras el sábado a las 11:41 p. m.",
    espera: (monto: string, horas: number, sale: string) => `${monto} USDC espera ${horas} h: sale ${sale}`,
    esperaSub: "Mientras espera, sigue en tu baúl y lo puedes frenar.",
    instante: (monto: string) => `${monto} USDC sale al instante. Lo pequeño no espera.`,
    instanteSub: (limite: string) => `Con este baúl salen hasta ${limite} USDC al día sin esperar.`,
    asimetria: "Hacer tu baúl más flojo también espera. Más estricto es inmediato.",
  },
  sabado: {
    titulo: "Sábado, 11:41 p. m. · A Camila le robaron la laptop",
    awanta: "Awanta",
    porTelegram: "por Telegram",
    camila: "Camila",
    hora: "11:43 p. m.",
    aviso: "Camila, alguien pidió sacar 1,500 USDC de tu baúl a «Cuenta nueva» (…X4tR).",
    avisoHora: "Sale mañana a las 11:41 p. m.",
    avisoSub: "Mientras tanto, tu plata sigue en tu baúl.",
    pregunta: "¿No fuiste tú? Frénalo aquí.",
    frenar: "No fui yo, frenar",
    frenarNota: "Es un ejemplo: tócalo, no se mueve nada.",
    noFuiYo: "No fui yo.",
    listo: "Ya está. Frenado. Tu plata no se movió.",
    listoSub: "Te dejamos un recibo con la hora y quién lo frenó.",
    otraVez: "Volver a ver el ejemplo",
    cierre: "Lo peor que pudo pasar ese día: 30 USDC, lo que sale al instante. Lo demás esperó.",
    nota: "Camila es una persona de ejemplo, no un caso real.",
    recibo: {
      encabezado: "RECIBO DE EJEMPLO",
      meta: ["AWT-7KQ2", "SÁB 28 NOV"] as [string, string],
      titulo: "Retiro frenado",
      monto: "1,500.00",
      filas: [
        ["Iba a", "Cuenta nueva (…X4tR)"],
        ["Pedido", "11:40 p. m."],
        ["Frenado", "11:43 p. m."],
        ["Lo frenó", "Camila"],
      ] as [string, string][],
      sello: { hora: "11:43 P. M.", quien: "CAMILA" },
    },
  },
  escrito: {
    titulo: "Lo que queda escrito.",
    lead: "No te pedimos que nos creas. Te damos cómo comprobarlo: el código es abierto, las reglas de tu baúl viven en un registro público y cada movimiento deja un recibo.",
    peorNumero: "30",
    peorUnidad: "USDC",
    peorLabel: "Lo peor que puede pasar hoy si alguien entra a tu cuenta, con el baúl Equilibrado. Lo demás espera.",
    recibo: {
      encabezado: "BAÚL DE DÓLARES DIGITALES (USDC)",
      meta: ["COMPROBANTE 000001", "EJEMPLO"] as [string, string],
      partidas: [
        { label: "Lo pequeño", value: "sale al instante" },
        { label: "Lo grande", value: "espera 24 h", tono: "espera" as const },
        { label: "Si no fuiste tú", value: "lo frenas" },
        { label: "Si algo huele mal", value: "todo a tu cuenta de rescate" },
        { label: "Awanta mueve tu plata", value: "NUNCA", tono: "nunca" as const },
      ],
      total: "LO PEOR QUE PUEDE PASAR HOY",
      totalMonto: "30.00",
      noIncluyeTitulo: "NO INCLUYE",
      noIncluye: [
        "Auditoría externa: las reglas aún no la tienen. Por eso hoy es solo Modo práctica.",
        "Lo que está fuera de tu baúl: solo protege lo que está dentro.",
        "Lo que sale al instante (hasta tu límite del día): eso no se frena.",
        "Avisos que no miras: sin alertas, la espera no te sirve.",
        "Cambio a soles: Awanta no es un banco ni un exchange.",
      ],
      practica: "MODO PRÁCTICA · DINERO DE PRUEBA",
      pie: "*** CÓDIGO ABIERTO · REGLAS PÚBLICAS ***",
      pie2: "Gracias por guardar. Vuelva pronto.",
      verCodigo: "Ver el código",
      verPrueba: "Ver prueba pública",
      pruebaNota:
        "Cada recibo tendrá su prueba pública en un registro que nadie puede borrar. Hoy Awanta es una simulación en tu navegador: todavía no hay prueba que enseñar.",
    },
  },
  faq: {
    titulo: "Lo que la gente nos pregunta.",
    items: [
      {
        q: "¿Awanta se queda con mi plata?",
        a: "No. Tu baúl es tuyo y se rige por reglas públicas. El equipo de Awanta no puede mover tu plata ni cambiar tus reglas. Solo tú confirmas desde tu app de pagos.",
      },
      {
        q: "¿Por qué tengo que esperar para sacar plata grande?",
        a: "Porque esa espera es tu tiempo para reaccionar. Si alguien entra a tu cuenta y pide sacar todo, no sale nada al momento: te llega un aviso y lo frenas. Siempre ves la hora exacta de salida.",
      },
      {
        q: "¿Y si necesito plata urgente?",
        a: "Lo pequeño sale al instante, hasta tu límite del día. Y lo que tienes en tu app de pagos sigue disponible para gastar. La espera solo aplica a lo grande que sale del baúl.",
      },
      {
        q: "¿Qué pasa si me roban el celular?",
        a: "Quien lo tenga solo podría sacar al instante lo de tu límite del día (por ejemplo, 30 USDC). Lo demás espera, y tú o tu persona de confianza lo pueden frenar o poner todo a salvo desde otro dispositivo.",
      },
      {
        q: "¿Qué es la cuenta de rescate?",
        a: "Es una cuenta que eliges al crear tu baúl y que no está en tu celular, como tu cuenta de un exchange o la de un familiar. Si pones todo a salvo, la plata va ahí. Nadie puede cambiar ese destino de golpe: cambiarlo también espera.",
      },
      {
        q: "¿Qué puede hacer mi persona de confianza?",
        a: "Recibe tus avisos y puede frenar un retiro o poner todo a salvo. Nunca puede sacar plata ni cambiar tus reglas.",
      },
      {
        q: "¿Puedo llevar mi plata a soles?",
        a: "Awanta no cambia dinero. Mandas tus dólares digitales a tu exchange de confianza y ahí los vendes por soles. En la app verás una vista previa de ese camino, rotulada como tal: no estamos conectados a ningún exchange.",
      },
      {
        q: "¿Cuánto cuesta?",
        a: "Cada movimiento tiene un costo de la operación de menos de 1 centavo. En Modo práctica usas dinero de prueba, así que no pagas nada real.",
      },
      {
        q: "¿Es dinero real?",
        a: "Todavía no. Awanta está en Modo práctica: funciona con dinero de prueba en la red de prueba de Solana. Las reglas aún no tienen auditoría externa, así que no guardes dinero real todavía.",
      },
    ],
  },
  practica: {
    titulo: "Estás viendo Awanta en Modo práctica",
    cuerpo:
      "Hoy Awanta funciona con dinero de prueba. Esta versión es una simulación en tu navegador: nada de lo que hagas mueve dólares reales. Las reglas del baúl aún no tienen auditoría externa: por eso todavía no es para guardar dinero real.",
    puntos: ["Dinero de prueba", "La espera dura 60 s para que la veas", "Sin auditoría externa todavía"],
  },
  final: {
    titulo: "Pruébalo sin dinero.",
    sub: "En dos minutos ves cómo se siente frenar un retiro que no hiciste.",
  },
  footer: {
    hecho: "Hecho en Lima para la Dev3Pack Global Hackathon 2026.",
    licencia: "Código abierto · Licencia MIT",
    codigo: "Código en GitHub",
    practica: "Modo práctica · dinero de prueba",
  },
} as const;
