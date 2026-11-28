// All user-facing copy follows the official vocabulary (docs/PRD.md §2.4):
// "baúl", "espera de seguridad", "cuenta de rescate", "Frenar", "Poner todo a salvo".
// Never say wallet/vault/timelock/panic/gas in these texts.

export const fmtUsdc = (raw: bigint | number | string): string => {
  const n = Number(raw) / 1_000_000;
  return n.toLocaleString("es-PE", { maximumFractionDigits: 2 });
};

export const fmtTime = (unixSeconds: number): string =>
  new Date(unixSeconds * 1000).toLocaleString("es-PE", {
    timeZone: "America/Lima",
    dateStyle: "short",
    timeStyle: "short",
  });

export const msg = {
  welcome:
    "Hola, soy el aviso de Awanta. Te escribo cuando algo se mueva en tu baúl.\n\n" +
    "Para vincularte, abre Awanta en tu navegador y toca «Activar avisos».",
  linked: "Listo, quedaste vinculado. Te aviso aquí si algo se mueve en tu baúl. (Modo práctica)",
  testAlert: "Aviso de prueba: si ves esto, tus avisos funcionan. (Modo práctica)",
  withdrawalRequested: (amount: string, dest: string, at: string, link: string) =>
    `Alguien pidió sacar ${amount} USDC hacia ${dest}.\nSale ${at}.\n\n¿No fuiste tú? Frénalo aquí:\n${link}`,
  withdrawalCancelled: (amount: string) => `Retiro de ${amount} USDC frenado. Tu plata sigue en tu baúl.`,
  withdrawalExecuted: (amount: string, dest: string) => `Salieron ${amount} USDC hacia ${dest}.`,
  configChangeRequested: (at: string, link: string) =>
    `Pidieron aflojar las reglas de tu baúl. Se aplica ${at}.\n\n¿No fuiste tú? Frénalo aquí:\n${link}`,
  secureAll: (amount: string, dest: string) =>
    `Todo se puso a salvo: ${amount} USDC llegaron a ${dest}, tu cuenta de rescate.`,
};
