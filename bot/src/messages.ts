// Telegram has one language. The bot does not read the web cookie (awanta-lang), so every
// chat gets the same copy: English, matching app/src/i18n/app/en.ts (vault, stop, rescue account).
// Times stay in America/Lima; only the wording and the locale of the numbers change.

export const fmtUsdc = (raw: bigint | number | string): string => {
  const n = Number(raw) / 1_000_000;
  return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
};

export const fmtTime = (unixSeconds: number): string =>
  new Date(unixSeconds * 1000).toLocaleString("en-US", {
    timeZone: "America/Lima",
    dateStyle: "short",
    timeStyle: "short",
  });

export const msg = {
  welcome:
    "Hi, I'm Awanta's alert. I message you when something moves in your vault.\n\n" +
    "To link this chat, open Awanta in your browser and tap \"Turn on Telegram alerts\".",
  linked: "You're linked. I'll message you here if something moves in your vault.",
  testAlert: "Test alert: if you can read this, your alerts work.",
  withdrawalRequested: (amount: string, dest: string, at: string, link: string) =>
    `Someone requested a withdrawal of ${amount} USDC to ${dest}.\nIt can leave ${at}.\n\nWasn't you? Stop it here:\n${link}`,
  withdrawalCancelled: (amount: string) => `Withdrawal of ${amount} USDC stopped. Your money is still in your vault.`,
  withdrawalExecuted: (amount: string, dest: string) => `${amount} USDC left for ${dest}.`,
  configChangeRequested: (at: string, link: string) =>
    `Someone asked to loosen your vault's rules. It applies ${at}.\n\nWasn't you? Stop it here:\n${link}`,
  secureAll: (amount: string, dest: string) =>
    `Everything was moved to safety: ${amount} USDC arrived at ${dest}, your rescue account.`,
};
