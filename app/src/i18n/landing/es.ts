// Copy de la landing (/) · identidad «La Mano» (docs/design/propuestas/10-landing.md).
// Español peruano cercano y sin jerga, con el vocabulario oficial del PRD (§2.4).
// Reglas: nunca «seguro», «garantizado» ni «100 %». No afirmar lo que no es verdad hoy:
// es un prototipo en devnet, sin auditoría externa y sin rampas a soles.
//
// Solo datos (texto y plantillas con {marcas}): se usa en componentes de servidor y lo que
// necesitan las islas de cliente (demo de la palma, perilla) viaja como props.
// La versión en inglés (./en.ts) tiene el tipo `LandingDict`: si falta una clave, no compila.

export const REPO_URL = "https://github.com/hallzyx/awanta";

export const es = {
  site: {
    name: "Awanta",
    title: "Awanta: tu plata sabe decir «espérate»",
    description:
      "Un baúl para tus dólares digitales (USDC) en Solana. Lo pequeño sale al toque, lo grande espera unas horas y, si no fuiste tú, lo frenas manteniendo la palma. Prototipo en Modo práctica, con plata de prueba.",
    ogAlt: "Awanta: tu plata sabe decir «espérate». Una palma blanca sobre azul eléctrico.",
    ogTitulo: "Tu plata sabe decir",
    ogAcento: "«espérate».",
    ogBajada: "Lo pequeño sale al toque. Lo grande espera, y tú decides si sale.",
    ogPill: "Modo práctica · plata de prueba",
    saltar: "Saltar al contenido",
  },
  idioma: {
    grupo: "Idioma",
  },
  presets: {
    tranquilo: { nombre: "Tranquilo", para: "Para el gasto del día a día" },
    equilibrado: { nombre: "Equilibrado", para: "El recomendado para empezar" },
    estricto: { nombre: "Estricto", para: "Para tu colchón de ahorro" },
  },
  banda: {
    luz: "Modo práctica",
    texto: "Es un prototipo en devnet: todo lo que ves usa plata de prueba.",
    corto: "Solo plata de prueba",
    enlace: "Qué significa",
  },
  nav: {
    inicio: "Awanta, inicio",
    principal: "Principal",
    links: [
      { href: "#como", label: "Cómo funciona" },
      { href: "#prueba", label: "Pruébalo" },
      { href: "#reglas", label: "Tus reglas" },
      { href: "#confianza", label: "Confianza" },
      { href: "#preguntas", label: "Preguntas" },
    ],
    cta: "Probar",
    ctaLargo: "Probar sin plata real",
  },
  hero: {
    eyebrow: "Tu baúl de dólares digitales (USDC)",
    titulo: "Tu plata sabe decir",
    acento: "«espérate».",
    bajada: "Lo pequeño sale al toque. Lo grande espera unas horas, y en ese rato tú decides si sale.",
    cta1: "Probar sin plata real",
    cta2: "Cómo funciona",
    notas: ["Sin registrarte", "Código abierto", "Plata de prueba"],
    phoneLabel:
      "Así se ve tu baúl: saldo de 2,140.50 dólares digitales y un retiro de 1,000 esperando, con el botón «Mantén la palma para frenar».",
  },
  phone: {
    hora: "9:41",
    modoLabel: "Modo:",
    modo: "Equilibrado",
    avatar: "CA",
    saldoLabel: "En tu baúl",
    saldo: "$2,140",
    centavos: ".50",
    acciones: ["Guardar", "Sacar", "Poner a salvo"],
    espera: "Retiro esperando",
    sale: "Sale en 21 h 14 min",
    monto: "$1,000.00",
    destinoA: "Hacia",
    destinoB: "Mi Binance (…9fK2)",
    destinoC: "· sale el sáb 29. Tú o tu contador pueden frenarlo.",
    mantener: "Mantén la palma para frenar",
    movimientos: [
      ["Cliente Madrid", "+$850.00"],
      ["Retiro al toque", "−$20.00"],
    ] as [string, string][],
    tabs: ["Baúl", "Movimientos", "Mi gente"],
  },
  como: {
    eyebrow: "Cómo funciona",
    titulo: "Tres pasos, cero jerga.",
    bajada: "Funciona junto a la app de pagos que ya usas: esa es para gastar, tu baúl es para guardar.",
    pasos: [
      {
        titulo: "Guardas",
        texto: "Pasas tus dólares digitales de tu app de pagos a tu baúl. Siguen siendo tuyos.",
      },
      {
        titulo: "Lo grande espera",
        texto: "Lo pequeño sale al toque. Lo grande espera unas horas y te llega un aviso.",
      },
      {
        titulo: "Si no fuiste tú, mantienes la palma",
        texto: "Tú o tu persona de confianza lo frenan. La plata no se mueve de tu baúl.",
      },
    ],
    ilus: {
      app: "Tu app de pagos",
      baul: "Tu baúl",
      monto: "+$500",
      sale: "Sale en 23 h",
      monto2: "$1,000",
      frenado: "Frenado",
      sigue: "Sigue en tu baúl",
    },
  },
  demo: {
    eyebrow: "Pruébalo aquí",
    titulo: "Mantén la palma. Frena.",
    bajada: "Apoya el dedo un segundo sobre la palma, o mantén presionada la barra espaciadora. Si sueltas antes, no pasa nada.",
    puntos: [
      "Un toque suelto no hace nada: así no frenas por error.",
      "Vibra suave mientras se llena y fuerte cuando frena.",
      "Tu persona de confianza también puede frenar.",
    ],
    tarjeta: {
      aviso: "¿No fuiste tú?",
      espera: "Retiro esperando",
      sale: "Sale en 23 h 58 min",
      monto: "$1,500.00",
      destinoA: "Hacia",
      destinoB: "Cuenta nueva (…X4tR)",
      destinoC: "· la pidieron hace 2 min.",
      frenado: "Frenado",
      sigue: "Tu plata sigue en tu baúl.",
    },
    boton: {
      reposo: "Mantén la palma para frenar",
      llenando: "Sigue… no sueltes",
      frenado: "Retiro frenado",
      instrucciones: "Mantén presionado un segundo, con el dedo o con la barra espaciadora o Enter, para frenar el retiro de ejemplo.",
    },
    vivo: {
      llenando: "Manteniendo. No sueltes.",
      cancelado: "Soltaste antes de tiempo. No pasó nada.",
      frenado: "Retiro frenado. Tu plata sigue en tu baúl.",
    },
    cancelado: "Soltaste antes: no pasó nada. Prueba otra vez.",
    reintentar: "Volver a probar",
    nota: "Es un ejemplo: aquí no se mueve plata.",
  },
  reglas: {
    eyebrow: "Tus reglas",
    titulo: "Una perilla, tres palabras.",
    bajada: "Eliges cuánto sale al toque y cuánto espera lo demás. Lo cambias cuando quieras.",
    grupo: "Elige cómo quieres tu baúl",
    alToque: "Sale al toque",
    /** {n}: monto en dólares. */
    alToqueValor: "hasta ${n} al día",
    espera: "Lo demás espera",
    /** {h}: horas. */
    esperaValor: "{h} horas",
    ejemplosTitulo: "Con ejemplos",
    ejemplos: [
      { que: "Un menú", monto: 12 },
      { que: "El recibo de luz", monto: 45 },
      { que: "Una laptop", monto: 900 },
    ],
    resultadoToque: "Sale al toque",
    resultadoEspera: "Espera {h} h",
    ejemplosNota: "Cada ejemplo como si fuera lo único que sacas en el día.",
    ojoTitulo: "Ojo",
    ojo: "Lo que sale al toque no espera: si alguien entra a tu cuenta, eso sí podría salir. Por eso el tope es chico.",
    aflojar: "Hacer tus reglas más flojas también espera. Así nadie te sube el límite a escondidas.",
    practica: "En Modo práctica la espera dura 1 minuto, para que la veas.",
  },
  confianza: {
    eyebrow: "Con honestidad",
    titulo: "Confía en las reglas, no en nosotros.",
    bajada: "Las reglas de tu baúl son código abierto y cada movimiento queda en un registro público.",
    tarjetas: [
      {
        dato: "Nunca",
        titulo: "Lo que Awanta no puede hacer",
        items: ["Mover tu plata.", "Cambiar tus reglas.", "Saltarse la espera."],
        tono: "nunca" as const,
      },
      {
        dato: "Sí",
        titulo: "Lo que sí hace",
        items: ["Hace esperar lo grande.", "Te deja frenarlo con la palma.", "Pone todo a salvo en tu cuenta de rescate."],
        tono: "si" as const,
      },
      {
        dato: "Aún no",
        titulo: "Lo que no incluye todavía",
        items: ["Auditoría externa.", "Cambio a soles: no es banco ni exchange.", "Plata real: hoy es solo de prueba."],
        tono: "aun" as const,
      },
    ] as { dato: string; titulo: string; items: string[]; tono: "nunca" | "si" | "aun" }[],
    recibo: {
      etiqueta: "Recibo de ejemplo",
      titulo: "Retiro frenado",
      monto: "$1,500.00",
      filas: [
        ["Iba a", "Cuenta nueva (…X4tR)"],
        ["Pedido", "Sáb 28 nov · 11:41 p. m."],
        ["Frenado", "Sáb 28 nov · 11:43 p. m."],
        ["Lo frenó", "Camila"],
        ["Código", "AWT-7KQ2"],
      ] as [string, string][],
      cuerda: "La cuerda se cortó en el nudo: el retiro no salió.",
      pie: "Cada recibo se puede revisar en un registro público que nadie puede borrar.",
    },
  },
  quipu: {
    etiqueta: "El quipu",
    titulo: "El primer ledger fue peruano: el quipu.",
    texto: "Cuerdas y nudos para llevar la cuenta. Awanta le suma la espera.",
  },
  faq: {
    eyebrow: "Preguntas",
    titulo: "Lo que nos preguntan.",
    otra: "¿Te quedó una duda? Pregúntanos en GitHub",
    items: [
      {
        q: "¿Awanta se queda con mi plata?",
        a: "No. Tu baúl es tuyo. Ni el equipo de Awanta puede mover tu plata ni cambiar tus reglas.",
      },
      {
        q: "¿Por qué lo grande tiene que esperar?",
        a: "Esa espera es tu tiempo para reaccionar. Si alguien pide sacar mucho, te llega un aviso y lo frenas manteniendo la palma.",
      },
      {
        q: "¿Qué pasa si me roban el celular?",
        a: "Lo que sale al toque sí podría perderse: hasta tu tope del día ($30 en Equilibrado). Lo grande espera, y tú o tu persona de confianza lo frenan o ponen todo a salvo.",
      },
      {
        q: "¿Y si necesito plata urgente?",
        a: "Lo pequeño sale al toque. Para lo grande, elige reglas más tranquilas o pídelo con tiempo: nadie te apura.",
      },
      {
        q: "¿Es plata real?",
        a: "Todavía no. Awanta es un prototipo en Modo práctica: funciona en devnet de Solana con plata de prueba y aún no tiene auditoría externa. No guardes dinero real.",
      },
    ],
  },
  final: {
    titulo: "Pruébalo sin plata real.",
    bajada: "En dos minutos creas un baúl de práctica y frenas un retiro que no hiciste.",
    cta: "Probar sin plata real",
    codigo: "Ver el código",
  },
  footer: {
    descripcion: "Un baúl para tus dólares digitales (USDC) en Solana. Lo pequeño sale al toque; lo grande espera.",
    columnas: [
      {
        titulo: "Producto",
        links: [
          { href: "#como", label: "Cómo funciona" },
          { href: "#prueba", label: "Pruébalo" },
          { href: "#reglas", label: "Tus reglas" },
          { href: "#preguntas", label: "Preguntas" },
          { href: "/app", label: "Abrir la app" },
        ],
      },
      {
        titulo: "Código abierto",
        links: [
          { href: REPO_URL, label: "Código en GitHub" },
          { href: `${REPO_URL}/blob/main/LICENSE`, label: "Licencia MIT" },
          { href: `${REPO_URL}/issues`, label: "Reportar un problema" },
        ],
      },
    ],
    practicaTitulo: "Modo práctica",
    practica:
      "Awanta es un prototipo hecho para la Dev3Pack Global Hackathon 2026. Funciona en devnet de Solana con plata de prueba: nada de lo que ves aquí es dinero real. Las reglas aún no tienen auditoría externa. Awanta no es un banco ni un exchange, no cambia dinero y no da asesoría financiera.",
    derechos: "© 2026 Awanta contributors · Licencia MIT",
    hecho: "Hecho en Lima, Perú.",
    externo: "(abre en otra pestaña)",
  },
};

/** Forma del diccionario de la landing. `en` debe cumplirla clave por clave. */
export type LandingDict = typeof es;
