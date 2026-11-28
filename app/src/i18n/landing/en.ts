// Landing copy in English (glossary in docs/design/propuestas/12-i18n.md).
// Same honesty rules as Spanish: never "safe", "secure", "guaranteed" or "100%" as a promise.
// It is a devnet prototype with test money, no external audit and no real on/off-ramps.
import { REPO_URL, type LandingDict } from "./es";

export const en: LandingDict = {
  site: {
    name: "Awanta",
    title: "Awanta: your money knows how to say “hold on.”",
    description:
      "A vault for your digital dollars (USDC) on Solana. Small amounts go out instantly, big ones wait a few hours and, if it wasn't you, you stop them by holding the palm. A prototype in Practice mode, with test money.",
    ogAlt: "Awanta: your money knows how to say “hold on.” A white palm on electric blue.",
    ogTitulo: "Your money knows how to say",
    ogAcento: "“hold on.”",
    ogBajada: "Small amounts go out instantly. Big ones wait, and you decide if they go.",
    ogPill: "Practice mode · test money",
    saltar: "Skip to content",
  },
  idioma: {
    grupo: "Language",
  },
  presets: {
    tranquilo: { nombre: "Relaxed", para: "For everyday spending" },
    equilibrado: { nombre: "Balanced", para: "The one we recommend to start" },
    estricto: { nombre: "Strict", para: "For your savings cushion" },
  },
  banda: {
    luz: "Practice mode",
    texto: "This is a devnet prototype: everything you see uses test money.",
    corto: "Test money only",
    enlace: "What this means",
  },
  nav: {
    inicio: "Awanta, home",
    principal: "Main",
    links: [
      { href: "#como", label: "How it works" },
      { href: "#prueba", label: "Try it" },
      { href: "#reglas", label: "Your rules" },
      { href: "#confianza", label: "Trust" },
      { href: "#preguntas", label: "Questions" },
    ],
    cta: "Try it",
    ctaLargo: "Try it with test money",
  },
  hero: {
    eyebrow: "Your vault for digital dollars (USDC)",
    titulo: "Your money knows how to say",
    acento: "“hold on.”",
    bajada: "Small amounts go out instantly. Big ones wait a few hours, and in that time you decide if they go.",
    cta1: "Try it with test money",
    cta2: "How it works",
    notas: ["No sign-up", "Open source", "Test money"],
    phoneLabel:
      "This is your vault: a balance of 2,140.50 digital dollars and a 1,000 withdrawal waiting, with the “Hold the palm to stop” button.",
  },
  phone: {
    hora: "9:41",
    modoLabel: "Mode:",
    modo: "Balanced",
    avatar: "CA",
    saldoLabel: "In your vault",
    saldo: "$2,140",
    centavos: ".50",
    acciones: ["Add", "Withdraw", "Move to safety"],
    espera: "Withdrawal waiting",
    sale: "Goes out in 21 h 14 min",
    monto: "$1,000.00",
    destinoA: "To",
    destinoB: "My Binance (…9fK2)",
    destinoC: "· goes out Sat, Nov 29. You or your accountant can stop it.",
    mantener: "Hold the palm to stop",
    movimientos: [
      ["Client in Madrid", "+$850.00"],
      ["Instant withdrawal", "−$20.00"],
    ],
    tabs: ["Vault", "Activity", "My people"],
  },
  como: {
    eyebrow: "How it works",
    titulo: "Three steps, zero jargon.",
    bajada: "It works alongside the payments app you already use: that one is for spending, your vault is for keeping.",
    pasos: [
      {
        titulo: "You put money in",
        texto: "Move your digital dollars from your payments app into your vault. They're still yours.",
      },
      {
        titulo: "Big amounts wait",
        texto: "Small amounts go out instantly. Big ones wait a few hours, and you get an alert.",
      },
      {
        titulo: "Wasn't you? Hold the palm",
        texto: "You or your trusted person stop it. The money doesn't leave your vault.",
      },
    ],
    ilus: {
      app: "Your payments app",
      baul: "Your vault",
      monto: "+$500",
      sale: "Goes out in 23 h",
      monto2: "$1,000",
      frenado: "Stopped",
      sigue: "Still in your vault",
    },
  },
  demo: {
    eyebrow: "Try it here",
    titulo: "Hold the palm. Stop it.",
    bajada: "Rest your finger on the palm for a second, or hold down the space bar. If you let go early, nothing happens.",
    puntos: [
      "A quick tap does nothing, so you can't stop something by accident.",
      "It buzzes softly while it fills and firmly when it stops.",
      "Your trusted person can stop it too.",
    ],
    tarjeta: {
      aviso: "Wasn't you?",
      espera: "Withdrawal waiting",
      sale: "Goes out in 23 h 58 min",
      monto: "$1,500.00",
      destinoA: "To",
      destinoB: "New account (…X4tR)",
      destinoC: "· requested 2 min ago.",
      frenado: "Stopped",
      sigue: "Your money is still in your vault.",
    },
    boton: {
      reposo: "Hold the palm to stop",
      llenando: "Keep holding… don't let go",
      frenado: "Withdrawal stopped",
      instrucciones: "Press and hold for one second, with your finger, the space bar or Enter, to stop the sample withdrawal.",
    },
    vivo: {
      llenando: "Holding. Don't let go.",
      cancelado: "You let go too early. Nothing happened.",
      frenado: "Withdrawal stopped. Your money is still in your vault.",
    },
    cancelado: "You let go early: nothing happened. Try again.",
    reintentar: "Try again",
    nota: "It's just an example: no money moves here.",
  },
  reglas: {
    eyebrow: "Your rules",
    titulo: "One dial, three words.",
    bajada: "You choose how much goes out instantly and how long the rest waits. Change it whenever you want.",
    grupo: "Choose how you want your vault",
    alToque: "Goes out instantly",
    alToqueValor: "up to ${n} a day",
    espera: "Everything else waits",
    esperaValor: "{h} hours",
    ejemplosTitulo: "With examples",
    ejemplos: [
      { que: "Lunch", monto: 12 },
      { que: "The electric bill", monto: 45 },
      { que: "A laptop", monto: 900 },
    ],
    resultadoToque: "Instantly",
    resultadoEspera: "Waits {h} h",
    ejemplosNota: "Each example as if it were the only thing you take out that day.",
    ojoTitulo: "Heads-up",
    ojo: "What goes out instantly doesn't wait: if someone gets into your account, that part could go. That's why the cap is small.",
    aflojar: "Loosening your rules also waits. That way nobody can raise your limit behind your back.",
    practica: "In Practice mode the wait lasts 1 minute, so you can watch it.",
  },
  confianza: {
    eyebrow: "Honestly",
    titulo: "Trust the rules, not us.",
    bajada: "Your vault's rules are open source, and every move is recorded on a public ledger.",
    tarjetas: [
      {
        dato: "Never",
        titulo: "What Awanta can't do",
        items: ["Move your money.", "Change your rules.", "Skip the wait."],
        tono: "nunca",
      },
      {
        dato: "Yes",
        titulo: "What it does do",
        items: ["Makes big amounts wait.", "Lets you stop them with the palm.", "Moves everything to your rescue account."],
        tono: "si",
      },
      {
        dato: "Not yet",
        titulo: "What it doesn't include yet",
        items: ["An external audit.", "Cashing out to soles: it's not a bank or an exchange.", "Real money: today it's test money only."],
        tono: "aun",
      },
    ],
    recibo: {
      etiqueta: "Sample receipt",
      titulo: "Withdrawal stopped",
      monto: "$1,500.00",
      filas: [
        ["Going to", "New account (…X4tR)"],
        ["Requested", "Sat, Nov 28 · 11:41 PM"],
        ["Stopped", "Sat, Nov 28 · 11:43 PM"],
        ["Stopped by", "Camila"],
        ["Code", "AWT-7KQ2"],
      ],
      cuerda: "The cord was cut at the knot: the withdrawal didn't go out.",
      pie: "Anyone can check every receipt on a public ledger that nobody can erase.",
    },
  },
  quipu: {
    etiqueta: "The quipu",
    titulo: "The first ledger was Peruvian: the quipu.",
    texto: "Cords and knots to keep count. Awanta adds the wait.",
  },
  faq: {
    eyebrow: "Questions",
    titulo: "What people ask us.",
    otra: "Still have a question? Ask us on GitHub",
    items: [
      {
        q: "Does Awanta hold my money?",
        a: "No. Your vault is yours. Not even the Awanta team can move your money or change your rules.",
      },
      {
        q: "Why do big amounts have to wait?",
        a: "That wait is your time to react. If someone asks to take out a lot, you get an alert and you stop it by holding the palm.",
      },
      {
        q: "What if my phone gets stolen?",
        a: "What goes out instantly could be lost: up to your daily cap ($30 on Balanced). Big amounts wait, and you or your trusted person can stop them or move everything to safety.",
      },
      {
        q: "What if I need money urgently?",
        a: "Small amounts go out instantly. For big ones, pick more relaxed rules or request it ahead of time: nobody is rushing you.",
      },
      {
        q: "Is it real money?",
        a: "Not yet. Awanta is a prototype in Practice mode: it runs on Solana's devnet with test money and has no external audit yet. Don't keep real money in it.",
      },
    ],
  },
  final: {
    titulo: "Try it with test money.",
    bajada: "In two minutes you set up a practice vault and stop a withdrawal you didn't make.",
    cta: "Try it with test money",
    codigo: "See the code",
  },
  footer: {
    descripcion: "A vault for your digital dollars (USDC) on Solana. Small amounts go out instantly; big ones wait.",
    columnas: [
      {
        titulo: "Product",
        links: [
          { href: "#como", label: "How it works" },
          { href: "#prueba", label: "Try it" },
          { href: "#reglas", label: "Your rules" },
          { href: "#preguntas", label: "Questions" },
          { href: "/app", label: "Open the app" },
        ],
      },
      {
        titulo: "Open source",
        links: [
          { href: REPO_URL, label: "Code on GitHub" },
          { href: `${REPO_URL}/blob/main/LICENSE`, label: "MIT License" },
          { href: `${REPO_URL}/issues`, label: "Report an issue" },
        ],
      },
    ],
    practicaTitulo: "Practice mode",
    practica:
      "Awanta is a prototype built for the Dev3Pack Global Hackathon 2026. It runs on Solana's devnet with test money: nothing you see here is real money. The rules haven't had an external audit yet. Awanta isn't a bank or an exchange, doesn't exchange currency and doesn't give financial advice.",
    derechos: "© 2026 Awanta contributors · MIT License",
    hecho: "Made in Lima, Peru.",
    externo: "(opens in a new tab)",
  },
};
