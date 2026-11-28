// Quién firma: la billetera de práctica (cuenta temporal del navegador) o una billetera
// compatible con Wallet Standard (Phantom, Solflare, Backpack…). Siempre firmamos con la cadena
// «solana:devnet» y enviamos nosotros la transacción a nuestro RPC de devnet.

import { getWallets } from "@wallet-standard/app";
import type { Wallet, WalletAccount } from "@wallet-standard/base";
import { Keypair, PublicKey, Transaction } from "@solana/web3.js";
import bs58 from "bs58";

export interface TxSigner {
  readonly kind: "practica" | "externa";
  readonly id: string;
  readonly name: string;
  readonly icon?: string;
  readonly publicKey: PublicKey;
  signTransaction(tx: Transaction): Promise<Transaction>;
  disconnect(): Promise<void>;
}

const PRACTICE_KEY = "awanta:devnet:practica:llave";
const RESCUE_KEY = "awanta:devnet:practica:rescate";
const LAST_WALLET = "awanta:devnet:billetera";

function store(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Billetera de práctica: una llave temporal guardada solo en este navegador. Solo devnet.
// ---------------------------------------------------------------------------

export class PracticeSigner implements TxSigner {
  readonly kind = "practica" as const;
  readonly id = "practica";
  readonly name = "Billetera de práctica";
  constructor(private kp: Keypair) {}
  get publicKey() {
    return this.kp.publicKey;
  }
  async signTransaction(tx: Transaction) {
    tx.partialSign(this.kp);
    return tx;
  }
  async disconnect() {}

  /** Lee la llave guardada o crea una nueva. */
  static loadOrCreate(): PracticeSigner {
    const s = store();
    const saved = s?.getItem(PRACTICE_KEY);
    if (saved) {
      try {
        return new PracticeSigner(Keypair.fromSecretKey(bs58.decode(saved)));
      } catch {
        /* llave dañada: se crea otra */
      }
    }
    const kp = Keypair.generate();
    s?.setItem(PRACTICE_KEY, bs58.encode(kp.secretKey));
    return new PracticeSigner(kp);
  }

  static exists(): boolean {
    return Boolean(store()?.getItem(PRACTICE_KEY));
  }

  /** Borra la llave de práctica (y su cuenta de rescate de práctica) de este navegador. */
  static forget() {
    store()?.removeItem(PRACTICE_KEY);
    store()?.removeItem(RESCUE_KEY);
  }
}

/**
 * Cuenta de rescate de práctica: otra llave del navegador, para quien no tiene una segunda
 * billetera. Se rotula siempre como de práctica (con plata real tendría que estar en otro equipo).
 */
export function practiceRescueAddress(): string {
  const s = store();
  const saved = s?.getItem(RESCUE_KEY);
  if (saved) {
    try {
      return Keypair.fromSecretKey(bs58.decode(saved)).publicKey.toBase58();
    } catch {
      /* se crea otra */
    }
  }
  const kp = Keypair.generate();
  s?.setItem(RESCUE_KEY, bs58.encode(kp.secretKey));
  return kp.publicKey.toBase58();
}

// ---------------------------------------------------------------------------
// Wallet Standard
// ---------------------------------------------------------------------------

const CHAIN = "solana:devnet";

type ConnectFeature = {
  "standard:connect": { connect(input?: { silent?: boolean }): Promise<{ accounts: readonly WalletAccount[] }> };
};
type DisconnectFeature = { "standard:disconnect"?: { disconnect(): Promise<void> } };
type SignFeature = {
  "solana:signTransaction": {
    signTransaction(
      ...inputs: { account: WalletAccount; transaction: Uint8Array; chain?: string }[]
    ): Promise<{ signedTransaction: Uint8Array }[]>;
  };
};

function usable(w: Wallet): boolean {
  const f = w.features as Record<string, unknown>;
  return "standard:connect" in f && "solana:signTransaction" in f && w.chains.some((c) => c.startsWith("solana:"));
}

/** Billeteras instaladas que pueden firmar transacciones de Solana. */
export function detectWallets(): Wallet[] {
  if (typeof window === "undefined") return [];
  try {
    return getWallets().get().filter(usable);
  } catch {
    return [];
  }
}

/** Escucha billeteras que se registran tarde (las extensiones cargan después de la página). */
export function onWalletsChange(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const api = getWallets();
  const off1 = api.on("register", cb);
  const off2 = api.on("unregister", cb);
  return () => {
    off1();
    off2();
  };
}

export class StandardSigner implements TxSigner {
  readonly kind = "externa" as const;
  constructor(
    private wallet: Wallet,
    private account: WalletAccount,
  ) {}
  get id() {
    return `std:${this.wallet.name}`;
  }
  get name() {
    return this.wallet.name;
  }
  get icon() {
    return this.wallet.icon;
  }
  get publicKey() {
    return new PublicKey(this.account.address);
  }
  async signTransaction(tx: Transaction) {
    const f = this.wallet.features as unknown as SignFeature;
    const bytes = tx.serialize({ requireAllSignatures: false, verifySignatures: false });
    const [res] = await f["solana:signTransaction"].signTransaction({
      account: this.account,
      transaction: new Uint8Array(bytes),
      chain: CHAIN,
    });
    return Transaction.from(res.signedTransaction);
  }
  async disconnect() {
    const f = this.wallet.features as unknown as DisconnectFeature;
    try {
      await f["standard:disconnect"]?.disconnect();
    } catch {
      /* algunas billeteras no lo implementan */
    }
    store()?.removeItem(LAST_WALLET);
  }

  static async connect(wallet: Wallet, silent = false): Promise<StandardSigner | null> {
    const f = wallet.features as unknown as ConnectFeature;
    const { accounts } = await f["standard:connect"].connect(silent ? { silent: true } : undefined);
    const acc = accounts.find((a) => a.chains.some((c) => c.startsWith("solana:"))) ?? accounts[0];
    if (!acc) return null;
    store()?.setItem(LAST_WALLET, wallet.name);
    return new StandardSigner(wallet, acc);
  }
}

export function lastWalletName(): string | null {
  return store()?.getItem(LAST_WALLET) ?? null;
}

export function rememberWallet(name: string | null) {
  const s = store();
  if (!s) return;
  if (name) s.setItem(LAST_WALLET, name);
  else s.removeItem(LAST_WALLET);
}

/** En el celular, Phantom no se inyecta en el navegador: se abre la app dentro de Phantom. */
export function phantomBrowseLink(url: string): string {
  const origin = new URL(url).origin;
  return `https://phantom.app/ul/browse/${encodeURIComponent(url)}?ref=${encodeURIComponent(origin)}`;
}
export function solflareBrowseLink(url: string): string {
  const origin = new URL(url).origin;
  return `https://solflare.com/ul/v1/browse/${encodeURIComponent(url)}?ref=${encodeURIComponent(origin)}`;
}
