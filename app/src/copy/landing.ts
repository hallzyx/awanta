// Copy de la landing (/). Mismo vocabulario oficial que la app (PRD §2.4).
// Nunca "seguro", "garantizado" ni "100 %".

export const REPO_URL = "https://github.com/hallzyx/awanta";

export const landing = {
  ribbon: "Modo práctica · Hoy Awanta funciona solo con dinero de prueba.",
  ribbonLink: "Qué significa",
  nav: [
    { href: "#como-funciona", label: "Cómo funciona" },
    { href: "#camila", label: "Historia" },
    { href: "#que-puede", label: "Qué NO hace" },
    { href: "#preguntas", label: "Preguntas" },
  ],
  ctaProbar: "Probar sin dinero",
  ctaCrear: "Crear mi baúl",
  hero: {
    eyebrow: "Baúl de dólares digitales (USDC) en Solana",
    titleA: "Tu plata,",
    titleB: "con freno de mano.",
    lead: "Tu app de pagos es para gastar; Awanta es para guardar: los retiros grandes esperan y tú decides si salen.",
    secondary: "Cómo funciona en 30 s",
    trust: ["Código abierto", "Reglas públicas", "Awanta nunca puede mover tu plata"],
  },
  demo: {
    caption: "Ejemplo interactivo · Modo práctica",
    chip: "Retiro en espera",
    monto: "1,500",
    destino: "Cuenta nueva",
    ult4: "X4tR",
    aviso: "¿No fuiste tú? Frénalo aquí.",
    calma: "Mientras espera, tu plata sigue en tu baúl.",
    frenar: "No fui yo, frenar",
    frenado: "Retiro frenado",
    frenadoSub: "Los 1,500 USDC se quedan en tu baúl.",
    salio: "Ya podía salir",
    salioSub: "En la vida real tendrías 24 h para frenarlo. Aquí, 20 s.",
    otraVez: "Ver otra vez",
    saleEn: "Sale en",
    practica: "Aquí la espera dura 20 s para que lo veas.",
  },
  pasos: {
    kicker: "Cómo funciona en 30 s",
    titulo: "Lo pequeño sale al instante. Lo grande espera.",
    sub: "Y mientras espera, tú puedes frenarlo. Así de simple.",
    items: [
      {
        titulo: "Guardas tus dólares digitales en tu baúl",
        cuerpo: "Funciona junto a la app de pagos que ya usas, como Phantom. Tu app es para gastar; tu baúl, para guardar.",
      },
      {
        titulo: "Lo pequeño sale al instante. Lo grande espera.",
        cuerpo: "Tú eliges cuánto puede salir al día sin esperar. Lo que pase de eso espera unas horas, con hora exacta de salida.",
      },
      {
        titulo: "¿No fuiste tú? Lo frenas.",
        cuerpo: "Te llega un aviso con un botón para frenar. Si algo huele mal, pones todo a salvo en tu cuenta de rescate.",
      },
    ],
    ejemploChico: { monto: "20 USDC", label: "Sale al instante" },
    ejemploGrande: { monto: "1,500 USDC", label: "Espera 24 h · puedes frenarlo" },
    nota: "La espera no es un castigo: es el tiempo que te regalas para reaccionar.",
  },
  camila: {
    kicker: "Historia de ejemplo",
    titulo: "El sábado en que a Camila le robaron el celular",
    intro:
      "Camila tiene 27 años, es diseñadora freelance en Lima y cobra en dólares digitales de clientes de afuera. Usa Phantom, pero no es técnica.",
    hitos: [
      {
        hora: "10:05 a. m.",
        titulo: "Crea su baúl en menos de 3 minutos",
        cuerpo: "Elige el preset Equilibrado y su cuenta de rescate, «Mi Binance». Guarda 2,000 USDC y deja 200 para gastar.",
        tono: "calma",
      },
      {
        hora: "10:12 a. m.",
        titulo: "Saca 20 USDC: salen al instante",
        cuerpo: "Lo pequeño no espera. Le queda su recibo, como un comprobante de pago.",
        tono: "calma",
      },
      {
        hora: "11:40 p. m.",
        titulo: "Alguien abre su app y pide sacar 1,500 USDC",
        cuerpo: "Es más de lo que sale al día, así que queda en espera de 24 h. No sale nada todavía.",
        tono: "espera",
      },
      {
        hora: "11:41 p. m.",
        titulo: "Le llega el aviso a su laptop",
        cuerpo: "«Se pidió sacar 1,500 USDC a “Cuenta nueva” (…X4tR). Sale el domingo a las 11:40 p. m. ¿No fuiste tú? Frénalo aquí.»",
        tono: "espera",
      },
      {
        hora: "11:43 p. m.",
        titulo: "Toca «No fui yo, frenar» y pone todo a salvo",
        cuerpo: "Los 1,980 USDC que quedaban llegan a «Mi Binance», la cuenta que eligió en la mañana. Nadie podía cambiar ese destino de golpe.",
        tono: "frenar",
      },
    ],
    cierre: "Lo peor que pudo pasar ese día: 30 USDC, lo que sale al instante. Lo demás esperó.",
    nota: "Camila es una persona de ejemplo, no un caso real.",
  },
  presets: {
    kicker: "Tres maneras de cuidarte",
    titulo: "Eliges tus reglas, sin hacer cálculos",
    peor: (n: string) => `Peor caso en un día: ${n} USDC`,
    porDia: "Sale al instante",
    espera: "Lo grande espera",
    asimetria:
      "Cambiar estas reglas para hacerlas más flojas también espera. Así nadie puede subir tu límite a escondidas. Hacerlas más estrictas es inmediato.",
    practica: "En Modo práctica la espera dura 60 s para que lo veas funcionar.",
    recomendado: "Recomendado",
  },
  limites: {
    kicker: "Honestidad primero",
    titulo: "Qué puede y qué NO puede hacer Awanta",
    puedeTitulo: "Awanta sí puede",
    noTitulo: "Awanta no puede",
    puede: [
      "Hacer que los retiros grandes esperen, para que tengas tiempo de frenarlos.",
      "Mandar todo a tu cuenta de rescate si algo huele mal.",
      "Avisarte cuando algo se mueve.",
      "Dejar que una persona de confianza frene por ti, sin poder sacar nada.",
    ],
    no: [
      "No protege lo que tienes fuera de tu baúl.",
      "Lo que sale al instante (hasta tu límite del día) se puede perder si alguien entra a tu cuenta.",
      "Si no miras tus avisos, la espera no te sirve.",
      "No cambia dinero a soles ni es un banco.",
      "Las reglas de tu baúl aún no tienen auditoría externa. Por eso hoy solo funciona en Modo práctica.",
    ],
  },
  confianza: {
    kicker: "Confianza con hechos, no con promesas",
    titulo: "No te pedimos que nos creas. Te damos cómo comprobarlo.",
    items: [
      {
        titulo: "Código abierto",
        cuerpo: "Todo el código de Awanta es público. Cualquiera puede revisar qué hace y qué no hace.",
        link: "Ver el código",
      },
      {
        titulo: "Reglas públicas",
        cuerpo:
          "Las reglas de tu baúl viven en un registro público. Ningún servidor, ni siquiera el equipo de Awanta, puede saltárselas ni mover tu plata.",
      },
      {
        titulo: "Un recibo por cada movimiento",
        cuerpo:
          "Monto, destino con nombre, hora y quién lo hizo. Lo compartes por WhatsApp y, si quieres, ves la prueba pública.",
      },
    ],
    recibo: {
      sello: "Modo práctica · dinero de prueba",
      titulo: "Retiro frenado",
      monto: "1,500 USDC",
      filas: [
        ["Iba a", "Cuenta nueva (…X4tR)"],
        ["Pedido", "sáb 28 nov, 11:40 p. m."],
        ["Frenado", "sáb 28 nov, 11:43 p. m."],
        ["Lo frenó", "Tú (Camila)"],
      ],
      nota: "Recibo de ejemplo",
    },
  },
  faq: {
    kicker: "Preguntas frecuentes",
    titulo: "Lo que la gente nos pregunta",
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
        a: "Todavía no. Awanta está en Modo práctica: funciona con dinero de prueba en la red de prueba de Solana (devnet). Las reglas aún no tienen auditoría externa, así que no guardes dinero real todavía.",
      },
    ],
  },
  practica: {
    titulo: "Estás viendo Awanta en Modo práctica",
    cuerpo:
      "Hoy Awanta funciona con dinero de prueba en la red de prueba de Solana (devnet). Nada de lo que hagas mueve dólares reales. Las reglas del baúl aún no tienen auditoría externa: por eso todavía no es para guardar dinero real.",
    puntos: ["Dinero de prueba", "La espera dura 60 s para que la veas", "Sin auditoría externa todavía"],
  },
  final: {
    titulo: "Espérate un toque. Pruébalo sin dinero.",
    sub: "En dos minutos ves cómo se siente frenar un retiro que no hiciste.",
  },
  footer: {
    hecho: "Hecho en Lima para la Dev3Pack Global Hackathon 2026.",
    licencia: "Código abierto · Licencia MIT",
    codigo: "Código en GitHub",
    practica: "Modo práctica · dinero de prueba",
  },
} as const;
