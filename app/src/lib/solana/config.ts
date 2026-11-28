// Configuración de red. Awanta es un prototipo: SOLO devnet.
// Cualquier RPC que no sea devnet se rechaza dos veces: por la URL y por el hash génesis.

export const DEVNET_GENESIS_HASH = "EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG";
export const DEFAULT_DEVNET_RPC = "https://api.devnet.solana.com";

export const PROGRAM_ID_STR =
  process.env.NEXT_PUBLIC_PROGRAM_ID || "ARvxHjkkjL4SiAvxeFYMPJF28kUBNcD3ajABcXo8unb3";
/** USDC de prueba (6 decimales) creado por el equipo en devnet. */
export const USDC_MINT_STR =
  process.env.NEXT_PUBLIC_USDC_MINT || "2ffGpAmpTHJENabd2NkCTwyNqh3npUtQiLM4VN1y2z6W";
export const USDC_DECIMALS = 6;
export const BOT_USERNAME = (process.env.NEXT_PUBLIC_BOT_USERNAME || "").replace(/^@/, "");

export class NotDevnetError extends Error {
  constructor(detail: string) {
    super(`Awanta solo funciona en devnet (${detail}).`);
    this.name = "NotDevnetError";
  }
}

/** Rechaza por nombre cualquier URL que apunte a mainnet o testnet. */
export function devnetRpcUrl(raw = process.env.NEXT_PUBLIC_RPC_URL): string {
  const url = (raw || DEFAULT_DEVNET_RPC).trim();
  if (!/^https:\/\//.test(url) && !/^http:\/\/(localhost|127\.0\.0\.1)/.test(url)) {
    throw new NotDevnetError("la URL del RPC no es https");
  }
  if (/mainnet|testnet/i.test(url)) throw new NotDevnetError("la URL del RPC no es de devnet");
  return url;
}

/** Comprueba el hash génesis contra el de devnet. Devuelve el hash leído. */
export async function assertDevnet(getGenesisHash: () => Promise<string>): Promise<void> {
  const hash = await getGenesisHash();
  if (hash !== DEVNET_GENESIS_HASH) throw new NotDevnetError("el RPC no responde como devnet");
}

export function explorerTx(signature: string): string {
  return `https://explorer.solana.com/tx/${signature}?cluster=devnet`;
}

export function explorerAddress(address: string): string {
  return `https://explorer.solana.com/address/${address}?cluster=devnet`;
}

/** Enlace para activar avisos con el bot de Telegram, solo si el bot está configurado. */
export function telegramLink(vaultAddress: string): string | null {
  if (!BOT_USERNAME) return null;
  return `https://t.me/${BOT_USERNAME}?start=${vaultAddress}`;
}

export type VaultMode = "mock" | "devnet";

/** NEXT_PUBLIC_VAULT_MODE=mock usa el simulador local (sin red); cualquier otro valor, devnet. */
export const VAULT_MODE: VaultMode = process.env.NEXT_PUBLIC_VAULT_MODE === "mock" ? "mock" : "devnet";
