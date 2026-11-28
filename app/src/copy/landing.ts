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
    lead: "Los retiros grandes esperan. Si no fuiste tú, los frenas. Awanta nunca puede mover tu plata.",
  },
  pruebalo: {
    titulo: "Pruébalo: cada «a» es una hora de espera",
    chip: "Ejemplo",
    monto: "¿Cuánto sacas?",
    preset: "Tu baúl",
    espera: (monto: string, horas: number, sale: string) => `${monto} USDC espera ${horas} h: sale ${sale}`,
    esperaSub: "Mientras espera, lo puedes frenar.",
    instante: (monto: string) => `${monto} USDC sale al instante. Lo pequeño no espera.`,
    instanteSub: (limite: string) => `Hasta ${limite} USDC al día salen sin esperar.`,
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
    frenarNota: "Es un ejemplo: no se mueve nada.",
    noFuiYo: "No fui yo.",
    listo: "Ya está. Frenado. Tu plata no se movió.",
    listoSub: "Te dejamos un recibo con la hora y quién lo frenó.",
    otraVez: "Volver a ver el ejemplo",
    cierre: "Lo peor que pudo pasar ese día: 30 USDC. Lo demás esperó.",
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
    lead: "No te pedimos que nos creas. El código es abierto y cada movimiento deja un recibo.",
    peorNumero: "30",
    peorUnidad: "USDC",
    peorLabel: "Lo peor que puede pasar hoy si alguien entra a tu cuenta (baúl Equilibrado). Lo demás espera.",
    recibo: {
      encabezado: "BAÚL DE DÓLARES DIGITALES (USDC)",
      meta: ["COMPROBANTE 000001", "EJEMPLO"] as [string, string],
      partidas: [
        { label: "Lo pequeño", value: "sale al instante" },
        { label: "Lo grande", value: "espera 24 h", tono: "espera" as const },
        { label: "Si no fuiste tú", value: "lo frenas" },
        { label: "Awanta mueve tu plata", value: "NUNCA", tono: "nunca" as const },
      ],
      total: "LO PEOR QUE PUEDE PASAR HOY",
      totalMonto: "30.00",
      noIncluyeTitulo: "NO INCLUYE",
      /** Las tres limitaciones más importantes, siempre visibles (PRD §9). */
      noIncluye: [
        "Lo que sale al instante: eso puede perderse.",
        "Avisos que no miras: sin alertas, la espera no sirve.",
        "Auditoría externa: aún no la hay. Por eso es solo Modo práctica.",
      ],
      /** Plegadas detrás de un toque: no desaparecen. */
      noIncluyeMasLabel: (n: number) => `Ver ${n} cosas más que no incluye`,
      noIncluyeMas: [
        "Lo que está fuera de tu baúl: solo protege lo que está dentro.",
        "Cambio a soles: Awanta no es un banco ni un exchange.",
        "Respaldo de un banco o regulación: ningún diseño reemplaza eso.",
      ],
      practica: "MODO PRÁCTICA · DINERO DE PRUEBA",
      pie: "*** CÓDIGO ABIERTO · REGLAS PÚBLICAS ***",
      pie2: "Gracias por guardar. Vuelva pronto.",
      verCodigo: "Ver el código",
      pruebaNota: "Simulación en tu navegador: aún no hay prueba pública que enseñar.",
    },
  },
  faq: {
    titulo: "Lo que la gente nos pregunta.",
    /** Las esenciales, abiertas. */
    items: [
      {
        q: "¿Awanta se queda con mi plata?",
        a: "No. Tu baúl es tuyo. Nadie de Awanta puede mover tu plata ni cambiar tus reglas.",
      },
      {
        q: "¿Por qué tengo que esperar?",
        a: "Esa espera es tu tiempo para reaccionar. Si alguien pide sacar todo, te llega un aviso y lo frenas.",
      },
      {
        q: "¿Y si necesito plata urgente?",
        a: "Lo pequeño sale al instante. Lo que tienes en tu app de pagos sigue disponible.",
      },
      {
        q: "¿Qué pasa si me roban el celular?",
        a: "Solo podrían sacar tu límite del día (por ejemplo, 30 USDC). Lo demás espera, y lo puedes frenar desde otro dispositivo.",
      },
      {
        q: "¿Es dinero real?",
        a: "Todavía no. Es Modo práctica, con dinero de prueba. Las reglas aún no tienen auditoría externa: no guardes dinero real todavía.",
      },
    ],
    masLabel: (n: number) => `Ver ${n} preguntas más`,
    /** Plegadas: detrás de un toque. */
    mas: [
      {
        q: "¿Qué es la cuenta de rescate?",
        a: "Una cuenta que no está en tu celular, como tu Binance o la de un familiar. Si pones todo a salvo, la plata va ahí. Cambiarla también espera.",
      },
      {
        q: "¿Qué puede hacer mi persona de confianza?",
        a: "Recibe tus avisos y puede frenar un retiro o poner todo a salvo. Nunca puede sacar plata ni cambiar tus reglas.",
      },
      {
        q: "¿Puedo llevar mi plata a soles?",
        a: "Awanta no cambia dinero. Mandas tus dólares digitales a tu exchange y ahí los vendes. En la app hay una vista previa, rotulada como tal.",
      },
      {
        q: "¿Cuánto cuesta?",
        a: "Cada movimiento cuesta menos de 1 centavo. En Modo práctica no pagas nada real.",
      },
    ],
  },
  practica: {
    titulo: "Estás viendo Awanta en Modo práctica",
    cuerpo: [
      "Usas dinero de prueba, en una simulación en tu navegador.",
      "La espera dura 60 s para que la veas.",
      "Las reglas aún no tienen auditoría externa: no guardes dinero real todavía.",
    ],
  },
  final: {
    titulo: "Pruébalo sin dinero.",
    sub: "En dos minutos sientes cómo es frenar un retiro que no hiciste.",
  },
  footer: {
    hecho: "Hecho en Lima para la Dev3Pack Global Hackathon 2026.",
    licencia: "Código abierto · Licencia MIT",
    codigo: "Código en GitHub",
    practica: "Modo práctica · dinero de prueba",
  },
} as const;
