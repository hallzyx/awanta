// Shared app microcopy (Peruvian Spanish, no jargon). Product words:
// baúl (vault), espera de seguridad (safety wait), cuenta de rescate (rescue account),
// persona de confianza (trusted person), «Frenar» (Stop), «Poner a salvo» (Move to safety).
// Never «seguro», «garantizado», or «100 %» as a promise.
// The strings below are the Spanish source. The UI reads them through i18n, not from here directly
// when a screen already uses the dictionary. Do not translate the string values in this file.

export const app = {
  practica: {
    pill: "Modo práctica",
    pillLargo: "Modo práctica · plata de prueba",
    corto: "Plata de prueba en devnet. No es dinero real.",
    simulador: "Simulador local: nada sale de este navegador.",
  },
  nav: {
    baul: "Baúl",
    movimientos: "Movimientos",
    reglas: "Reglas",
    cuenta: "Cuenta",
    acciones: "Acciones",
    principal: "Navegación principal",
  },
  acciones: {
    guardar: { t: "Guardar", s: "Pasa plata de tu billetera al baúl" },
    sacar: { t: "Sacar", s: "Lo chico sale al toque; lo grande espera" },
    salvo: { t: "Poner a salvo", s: "Todo a tu cuenta de rescate, ahora" },
  },
  hold: {
    frenar: "Mantén la palma para frenar",
    frenando: "Sigue manteniendo…",
    frenado: "Frenado",
    frenandoRed: "Frenando…",
    soltaste: "Soltaste antes: no pasó nada.",
    instrucciones:
      "Mantén presionado con el dedo, el mouse o la barra espaciadora durante un segundo para frenar. Si sueltas antes, no pasa nada.",
  },
  ojoAlToque:
    "Lo que sale al toque no espera: si alguien entra a tu cuenta, eso sí se lo puede llevar. Por eso el tope diario es chico.",
  aflojarEspera: "Cambiar tus reglas para hacerlas más flojas también espera. Así nadie puede subir tu límite a escondidas.",
} as const;
