// Copy de la landing (/). Mismo vocabulario oficial que la app (PRD §2.4).
// Nunca "seguro", "garantizado" ni "100 %".
// Identidad «La Tapa» (docs/design/identity/): cada idea = etiqueta + titular corto con una
// palabra de acento en cursiva (titulo · acento · fin) + máx. 2 líneas + ilustración.

export const REPO_URL = "https://github.com/hallzyx/awanta";

export const landing = {
  ribbon: "Modo práctica · Hoy Awanta funciona solo con dinero de prueba.",
  ribbonCorto: "Modo práctica · solo dinero de prueba.",
  ribbonLink: "Qué significa",
  nav: [
    { href: "#como", label: "Cómo funciona" },
    { href: "#que-no-hace", label: "Qué NO hace" },
    { href: "#preguntas", label: "Preguntas" },
  ],
  ctaProbar: "Probar sin dinero",
  ctaCrear: "Crear mi baúl",
  /** El tagline pasa a metadatos, OG y pie (lugar secundario). */
  tagline: "Tu plata, con tapa.",
  hero: {
    etiqueta: "Tu baúl de dólares digitales",
    titulo: "Tu plata, con",
    acento: "tapa.",
    tituloB: "Lo grande, aguanta.",
    lead: "Tu app de pagos es para gastar. Awanta es para guardar: lo grande espera y, si no fuiste tú, lo frenas.",
    peorA: "Si alguien entra a tu cuenta, hoy arriesga como máx.",
    peorB: "30 USDC",
    peorC: "Con el baúl Equilibrado. Lo demás, aguanta 24 h.",
  },
  pruebalo: {
    titulo: "Pruébalo: ¿sale o aguanta?",
    chip: "Ejemplo",
    monto: "¿Cuánto sacas?",
    preset: "Tu baúl",
    espera: (monto: string, horas: number) => `${monto} USDC espera ${horas} h`,
    esperaSub: (sale: string) => `Mientras espera, lo frenas. Sale ${sale}`,
    instante: (monto: string) => `${monto} USDC sale al instante`,
    instanteSub: (limite: string) => `Hasta ${limite} USDC al día no esperan.`,
  },
  como: {
    etiqueta: "Cómo funciona",
    titulo: "Tu plata, en tres",
    acento: "pasos.",
    pasos: [
      { titulo: "Guardas", texto: "Pasas tus dólares digitales de tu app de pagos a tu baúl." },
      { titulo: "Lo grande espera", texto: "Lo pequeño sale al instante. Lo grande espera 24 h." },
      { titulo: "Si no fuiste tú, frenas", texto: "Te llega un aviso. Un toque y ese retiro no sale." },
    ],
  },
  /** Textos dentro de las mini-ilustraciones (decorativas: el dato ya está en los pasos). */
  ilus: {
    app: "Tu app de pagos",
    baul: "Tu baúl",
    guardado: "Guardado",
    instante: "al instante",
    espera: "espera 24 h",
    frenado: "FRENADO",
  },
  sabado: {
    etiqueta: "Míralo en acción",
    titulo: "Así te",
    acento: "avisa.",
    escena: "Sábado, 11:41 p. m. A Camila le robaron la laptop.",
    bot: "Awanta",
    porTelegram: "por Telegram",
    hora: "11:43 p. m.",
    aviso: "Camila, alguien pidió sacar 1,500 USDC de tu baúl a «Cuenta nueva» (…X4tR).",
    avisoHora: "Sale mañana a las 11:41 p. m.",
    pregunta: "¿No fuiste tú? Frénalo aquí.",
    frenar: "No fui yo, frenar",
    noFuiYo: "No fui yo.",
    listo: "Ya está. Frenado. Tu plata no se movió.",
    otraVez: "Volver a ver el ejemplo",
    nota: "Camila es una persona de ejemplo. Aquí no se mueve nada.",
    panel: {
      saldo: "En tu baúl",
      monto: "2,480.00",
      espera: "1,500 USDC en espera",
      sale: "Sale en 23 h 58 min",
      frenado: "1,500 USDC frenados",
      frenadoSub: "Siguen en tu baúl",
    },
    recibo: {
      encabezado: "RECIBO DE EJEMPLO",
      meta: ["AWT-7KQ2", "SÁB 28 NOV"] as [string, string],
      titulo: "Retiro frenado",
      monto: "1,500.00",
      filas: [
        ["Iba a", "Cuenta nueva (…X4tR)"],
        ["Frenado", "11:43 p. m."],
        ["Lo frenó", "Camila"],
      ] as [string, string][],
      sello: { hora: "11:43 P. M.", quien: "CAMILA" },
    },
  },
  peor: {
    etiqueta: "Lo peor que puede pasar hoy",
    titulo: "Lo peor tiene",
    acento: "tope.",
    numero: "30",
    unidad: "USDC",
    linea: "Si alguien entra a tu cuenta, hoy arriesga como máx. 30 USDC (baúl Equilibrado). Lo demás espera.",
    total: "En tu baúl: 2,480 USDC",
    sale: "30 pueden salir hoy",
    espera: "2,450 esperan 24 h",
  },
  pruebas: {
    etiqueta: "Por qué confiar",
    titulo: "No te pedimos que nos",
    acento: "creas.",
    tarjetas: [
      { dato: "24 h", titulo: "para arrepentirte", texto: "Lo grande espera. Mientras, lo puedes frenar.", tono: "espera" as const },
      { dato: "Nunca", titulo: "Awanta mueve tu plata", texto: "Tu baúl es tuyo. Nadie de Awanta puede moverlo.", tono: "calma" as const },
      { dato: "Abierto", titulo: "el código", texto: "Reglas públicas y un recibo por cada movimiento.", tono: "tinta" as const },
    ],
    verCodigo: "Ver el código",
  },
  noHace: {
    etiqueta: "Con honestidad",
    titulo: "Lo que",
    acento: "no",
    fin: "hace.",
    /** Las tres limitaciones más importantes, siempre visibles (PRD §9). */
    items: [
      { titulo: "Lo que sale al instante", texto: "Eso puede perderse si entran a tu cuenta." },
      { titulo: "Avisos que no miras", texto: "Sin alertas, la espera no te sirve." },
      { titulo: "Auditoría externa", texto: "Aún no la hay. Por eso es solo Modo práctica." },
    ],
    masLabel: (n: number) => `Ver ${n} cosas más que no hace`,
    /** Plegadas detrás de un toque: no desaparecen. */
    mas: [
      "Lo que está fuera de tu baúl: solo protege lo que está dentro.",
      "Cambio a soles: Awanta no es un banco ni un exchange.",
      "Respaldo de un banco o regulación: ningún diseño reemplaza eso.",
    ],
  },
  faq: {
    etiqueta: "Preguntas",
    titulo: "Lo que nos",
    acento: "preguntan.",
    /** Las esenciales: tarjetas plegables. */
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
    titulo: "Pruébalo sin",
    acento: "dinero.",
    sub: "En dos minutos sientes cómo es frenar un retiro que no hiciste.",
  },
  footer: {
    hecho: "Hecho en Lima para la Dev3Pack Global Hackathon 2026.",
    licencia: "Código abierto · Licencia MIT",
    codigo: "Código en GitHub",
    practica: "Modo práctica · dinero de prueba",
  },
} as const;
