// AnchorVaultClient talks to the Awanta program deployed on devnet.
// Instructions are built from the IDL (src/lib/solana/codec.ts), signed by a Wallet Standard
// wallet or the in-browser practice key, and sent to a devnet RPC.
// Balances and RPC responses are kept only in this tab's memory. createVault always passes
// wait_seconds = 60 (see PRACTICE_WAIT_SECONDS); the preset's hours are a display scale.

import { Buffer } from "buffer";
import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
  type AccountInfo,
} from "@solana/web3.js";
import { decodeAccount, encodeInstruction, eventsFromLogs, PROGRAM_ERRORS, type Decoded } from "./solana/codec";
import {
  assertDevnet,
  devnetRpcUrl,
  NotDevnetError,
  PROGRAM_ID_STR,
  USDC_DECIMALS,
  USDC_MINT_STR,
} from "./solana/config";
import { ata, createAtaIdempotentIx, parseTokenAccount, TOKEN_PROGRAM_ID, ATA_PROGRAM_ID } from "./solana/token";
import {
  detectWallets,
  LEGACY_PHANTOM_ID,
  LegacyPhantomSigner,
  legacyPhantom,
  lastWalletName,
  onWalletsChange,
  PracticeSigner,
  rememberWallet,
  StandardSigner,
  type TxSigner,
} from "./solana/wallets";
import { nameOf, profileOf, saveName, saveProfile } from "./names";
import { PRACTICE_WAIT_SECONDS, PRESETS, presetFromLimit } from "./presets";
import { VaultError, type FundResult, type VaultClient, type VaultErrorCode } from "./vault";
import type {
  ConfigChange,
  CreateVaultInput,
  Movement,
  MovementKind,
  NamedAccount,
  PendingWithdrawal,
  RequestState,
  RulesChange,
  RulesChangeResult,
  VaultState,
  WalletInfo,
  WalletOption,
} from "./types";

const PROGRAM_ID = new PublicKey(PROGRAM_ID_STR);
const MINT = new PublicKey(USDC_MINT_STR);
const UNIT = 10 ** USDC_DECIMALS;
const enc = new TextEncoder();
const SIMULATED = "awanta:devnet:simulados";

const toUnits = (n: number) => BigInt(Math.round(n * UNIT));
const fromUnits = (v: bigint | number) => Number(v) / UNIT;
const u64le = (n: bigint) => {
  const b = new Uint8Array(8);
  new DataView(b.buffer).setBigUint64(0, n, true);
  return b;
};

export function vaultPda(owner: PublicKey) {
  return PublicKey.findProgramAddressSync([enc.encode("vault"), owner.toBytes()], PROGRAM_ID)[0];
}
function withdrawalPda(vault: PublicKey, id: bigint) {
  return PublicKey.findProgramAddressSync([enc.encode("wd"), vault.toBytes(), u64le(id)], PROGRAM_ID)[0];
}
function configPda(vault: PublicKey, id: bigint) {
  return PublicKey.findProgramAddressSync([enc.encode("cfg"), vault.toBytes(), u64le(id)], PROGRAM_ID)[0];
}

interface RawVault {
  owner: string;
  mint: string;
  guardian: string | null;
  rescue: string;
  daily_limit: bigint;
  wait_seconds: bigint;
  window_start: bigint;
  spent_in_window: bigint;
  withdrawal_count: bigint;
  config_change_count: bigint;
  secure_nonce: number;
  created_at: bigint;
}
interface RawWithdrawal {
  vault: string;
  id: bigint;
  amount: bigint;
  destination: string;
  requested_at: bigint;
  executable_at: bigint;
  status: "Pending" | "Done" | "Cancelled";
  secure_nonce: number;
}
interface RawConfig {
  vault: string;
  id: bigint;
  new_daily_limit: bigint | null;
  new_wait_seconds: bigint | null;
  new_rescue: string | null;
  change_guardian: boolean;
  new_guardian: string | null;
  requested_at: bigint;
  executable_at: bigint;
  status: "Pending" | "Done" | "Cancelled";
  secure_nonce: number;
}

const short = (a: string) => `…${a.slice(-4)}`;

function ix(name: string, keys: [PublicKey, boolean, boolean][], args: Decoded = {}) {
  return new TransactionInstruction({
    programId: PROGRAM_ID,
    keys: keys.map(([pubkey, isSigner, isWritable]) => ({ pubkey, isSigner, isWritable })),
    data: Buffer.from(encodeInstruction(name, args)),
  });
}

function parseKey(address: string): PublicKey {
  try {
    return new PublicKey(address.trim());
  } catch {
    throw new VaultError("invalid_address");
  }
}

const PROGRAM_ERROR_CODES: Record<string, VaultErrorCode> = {
  NotOwner: "not_allowed",
  NotOwnerOrGuardian: "not_allowed",
  ZeroAmount: "empty",
  ExceedsDailyLimit: "over_daily_limit",
  WaitNotElapsed: "not_ready",
  NotPending: "not_pending",
  RequestVoided: "voided",
  InvalidRescue: "invalid_address",
  InvalidGuardian: "invalid_address",
  InvalidDestination: "invalid_address",
  InvalidTokenOwner: "invalid_address",
  InsufficientVaultBalance: "empty",
};

/** Maps a wallet, RPC, or program error to a VaultError the UI can explain. */
export function toVaultError(e: unknown, logs?: string[] | null, signature?: string): VaultError {
  if (e instanceof VaultError) return e;
  if (e instanceof NotDevnetError) return new VaultError("wrong_network", e.message);
  const msg = String((e as { message?: string })?.message ?? e ?? "");
  const code = (e as { code?: number })?.code;
  const text = `${msg}\n${(logs ?? []).join("\n")}`;
  if (code === 4001 || /reject|denied|cancel+ed by user|declined/i.test(msg)) return new VaultError("rejected", msg);
  const custom = new RegExp(`Program (\\w+) failed: custom program error: 0x([0-9a-f]+)`).exec(text);
  if (custom) {
    const n = parseInt(custom[2], 16);
    if (custom[1] === PROGRAM_ID_STR) {
      const name = PROGRAM_ERRORS[n];
      return new VaultError(PROGRAM_ERROR_CODES[name] ?? "unknown", name ?? msg, signature);
    }
    if (custom[1] === TOKEN_PROGRAM_ID.toBase58() && n === 1) return new VaultError("insufficient_usdc", msg, signature);
  }
  if (/insufficient funds for rent|insufficient lamports|no record of a prior credit|InsufficientFundsForFee/i.test(text))
    return new VaultError("insufficient_sol", msg, signature);
  if (/Error: insufficient funds/i.test(text)) return new VaultError("insufficient_usdc", msg, signature);
  if (/429|Too Many Requests|rate limit/i.test(text)) return new VaultError("rate_limited", msg, signature);
  if (/fetch|network|timeout|timed out|expired|block height exceeded|ECONN/i.test(msg)) return new VaultError("network", msg, signature);
  return new VaultError("unknown", msg, signature);
}

export class AnchorVaultClient implements VaultClient {
  readonly mode = "devnet" as const;
  private conn: Connection;
  private checked: Promise<void> | null = null;
  private signer: TxSigner | null = null;
  private listeners = new Set<() => void>();
  private subs: number[] = [];
  private subscribedTo = "";
  private clockOffsetMs = 0;
  private clockCheckedAt = 0;
  private txCache = new Map<string, Movement[]>();
  private lastVault: VaultState | null = null;

  constructor() {
    this.conn = new Connection(devnetRpcUrl(), { commitment: "confirmed" });
  }

  // ------------------------------------------------------------------ network

  /** Once per session: the RPC must answer with the devnet genesis hash. */
  private ready(): Promise<void> {
    if (!this.checked) {
      this.checked = assertDevnet(() => this.conn.getGenesisHash()).catch((e) => {
        this.checked = null;
        throw toVaultError(e);
      });
    }
    return this.checked;
  }

  /** Offset between the chain clock and this machine, so the countdown is not compared to a wrong local time. */
  private async syncClock() {
    if (Date.now() - this.clockCheckedAt < 5 * 60_000) return;
    this.clockCheckedAt = Date.now();
    try {
      const slot = await this.conn.getSlot("confirmed");
      const t = await this.conn.getBlockTime(slot);
      if (t) this.clockOffsetMs = t * 1000 - Date.now();
    } catch {
      /* no adjustment: fall back to the local clock */
    }
  }

  /** Chain time (unix seconds) → ISO on the local clock, after the offset above. */
  private chainIso(sec: bigint | number): string {
    return new Date(Number(sec) * 1000 - this.clockOffsetMs).toISOString();
  }

  private requireSigner(): TxSigner {
    if (!this.signer) throw new VaultError("no_wallet");
    return this.signer;
  }

  private async send(ixs: TransactionInstruction[]): Promise<string> {
    await this.ready();
    const s = this.requireSigner();
    let blockhash: string;
    let lastValidBlockHeight: number;
    try {
      ({ blockhash, lastValidBlockHeight } = await this.conn.getLatestBlockhash("confirmed"));
    } catch (e) {
      throw toVaultError(e);
    }
    const tx = new Transaction({ feePayer: s.publicKey, blockhash, lastValidBlockHeight }).add(...ixs);

    // Simulate before asking for a signature, so a program error never opens the wallet.
    try {
      const sim = await this.conn.simulateTransaction(tx);
      if (sim.value.err) throw toVaultError(new Error(JSON.stringify(sim.value.err)), sim.value.logs);
    } catch (e) {
      throw toVaultError(e);
    }

    let signed: Transaction;
    try {
      signed = await s.signTransaction(tx);
    } catch (e) {
      throw toVaultError(e);
    }
    let sig = "";
    try {
      sig = await this.conn.sendRawTransaction(signed.serialize(), { skipPreflight: false, maxRetries: 3 });
      const res = await this.conn.confirmTransaction({ signature: sig, blockhash, lastValidBlockHeight }, "confirmed");
      if (res.value.err) {
        const t = await this.conn.getTransaction(sig, { maxSupportedTransactionVersion: 0, commitment: "confirmed" });
        throw toVaultError(new Error(JSON.stringify(res.value.err)), t?.meta?.logMessages, sig);
      }
    } catch (e) {
      const logs = (e as { logs?: string[] })?.logs;
      throw toVaultError(e, logs, sig || undefined);
    }
    this.emit();
    return sig;
  }

  private emit() {
    this.listeners.forEach((l) => l());
  }

  // ------------------------------------------------------------------ wallets

  listWallets(): WalletOption[] {
    const opts: WalletOption[] = [{ id: "practica", nombre: "Billetera de práctica", tipo: "practica" }];
    const std = detectWallets();
    for (const w of std) opts.push({ id: `std:${w.name}`, nombre: w.name, tipo: "externa", icono: w.icon });
    // Fallback: Phantom is installed but did not announce itself through Wallet Standard.
    if (legacyPhantom() && !std.some((w) => /phantom/i.test(w.name))) {
      opts.push({ id: LEGACY_PHANTOM_ID, nombre: "Phantom", tipo: "externa" });
    }
    return opts;
  }

  onWalletsChange(cb: () => void) {
    return onWalletsChange(cb);
  }

  async restore(): Promise<WalletInfo | null> {
    if (this.signer) return this.getWallet();
    const last = lastWalletName();
    if (!last) return null;
    if (last === "practica") {
      if (!PracticeSigner.exists()) return null;
      this.signer = PracticeSigner.loadOrCreate();
      return this.getWallet();
    }
    if (last === LEGACY_PHANTOM_ID) {
      try {
        const s = await LegacyPhantomSigner.connect(true);
        if (!s) return null;
        this.signer = s;
        return this.getWallet();
      } catch {
        return null;
      }
    }
    // Extensions register a moment after the page loads: wait up to 1.5 s.
    let wallet = detectWallets().find((w) => w.name === last);
    if (!wallet) {
      wallet = await new Promise((resolve) => {
        const off = onWalletsChange(() => {
          const w = detectWallets().find((x) => x.name === last);
          if (w) {
            off();
            resolve(w);
          }
        });
        setTimeout(() => {
          off();
          resolve(undefined);
        }, 1500);
      });
    }
    if (!wallet) return null;
    try {
      const s = await StandardSigner.connect(wallet, true);
      if (!s) return null;
      this.signer = s;
      return this.getWallet();
    } catch {
      return null;
    }
  }

  async connect(walletId: string): Promise<WalletInfo> {
    if (walletId === "practica") {
      this.signer = PracticeSigner.loadOrCreate();
      rememberWallet("practica");
    } else if (walletId === LEGACY_PHANTOM_ID) {
      try {
        const s = await LegacyPhantomSigner.connect();
        if (!s) throw new VaultError("no_wallet");
        this.signer = s;
      } catch (e) {
        throw toVaultError(e);
      }
    } else {
      const name = walletId.replace(/^std:/, "");
      const wallet = detectWallets().find((w) => w.name === name);
      if (!wallet) throw new VaultError("no_wallet");
      try {
        const s = await StandardSigner.connect(wallet);
        if (!s) throw new VaultError("no_wallet");
        this.signer = s;
      } catch (e) {
        throw toVaultError(e);
      }
    }
    this.emit();
    const info = await this.getWallet();
    if (!info) throw new VaultError("no_wallet");
    return info;
  }

  async disconnect() {
    await this.signer?.disconnect();
    this.signer = null;
    rememberWallet(null);
    this.unsubscribeChain();
    this.lastVault = null;
    this.emit();
  }

  async reset(opts?: { olvidarPractica?: boolean }) {
    await this.disconnect();
    if (opts?.olvidarPractica) PracticeSigner.forget();
    this.emit();
  }

  async getWallet(): Promise<WalletInfo | null> {
    const s = this.signer;
    if (!s) return null;
    let saldoSol: number | null = null;
    let saldoUsdc: number | null = null;
    try {
      await this.ready();
      const [acc, tok] = await this.conn.getMultipleAccountsInfo([s.publicKey, ata(s.publicKey, MINT)]);
      saldoSol = (acc?.lamports ?? 0) / 1e9;
      saldoUsdc = tok ? fromUnits(parseTokenAccount(tok.data)?.amount ?? BigInt(0)) : 0;
    } catch {
      /* offline: show the wallet with no balances */
    }
    return {
      direccion: s.publicKey.toBase58(),
      nombre: s.name,
      tipo: s.kind,
      icono: s.icon,
      saldoSol,
      saldoUsdc,
    };
  }

  // ------------------------------------------------------------------ reading the vault

  async getVault(): Promise<VaultState | null> {
    if (!this.signer) return null;
    const v = await this.fetchVault(vaultPda(this.signer.publicKey));
    this.lastVault = v;
    if (v) this.subscribeChain(v);
    return v;
  }

  async getVaultAt(address: string): Promise<VaultState | null> {
    return this.fetchVault(parseKey(address));
  }

  private async fetchRawVault(vaultKey: PublicKey): Promise<{ raw: RawVault; balance: bigint } | null> {
    await this.ready();
    let infos: (AccountInfo<Buffer> | null)[];
    try {
      infos = await this.conn.getMultipleAccountsInfo([vaultKey, ata(vaultKey, MINT)]);
    } catch (e) {
      throw toVaultError(e);
    }
    const [vInfo, tInfo] = infos;
    if (!vInfo || !vInfo.owner.equals(PROGRAM_ID)) return null;
    const raw = decodeAccount<RawVault>("Vault", vInfo.data);
    if (!raw) return null;
    const balance = tInfo ? parseTokenAccount(tInfo.data)?.amount ?? BigInt(0) : BigInt(0);
    return { raw, balance };
  }

  private async fetchVault(vaultKey: PublicKey): Promise<VaultState | null> {
    await this.syncClock();
    const got = await this.fetchRawVault(vaultKey);
    if (!got) return null;
    const { raw, balance } = got;

    // Last 20 withdrawals and 10 config changes. Addresses come from known seeds, so this does not call getProgramAccounts.
    const wdKeys: PublicKey[] = [];
    for (let i = raw.withdrawal_count - BigInt(1); i >= BigInt(0) && wdKeys.length < 20; i--) wdKeys.push(withdrawalPda(vaultKey, i));
    const cfgKeys: PublicKey[] = [];
    for (let i = raw.config_change_count - BigInt(1); i >= BigInt(0) && cfgKeys.length < 10; i--) cfgKeys.push(configPda(vaultKey, i));
    let infos: (AccountInfo<Buffer> | null)[] = [];
    if (wdKeys.length + cfgKeys.length > 0) {
      try {
        infos = await this.conn.getMultipleAccountsInfo([...wdKeys, ...cfgKeys]);
      } catch (e) {
        throw toVaultError(e);
      }
    }
    const simulated = this.simulatedIds();
    const ownerToken = ata(new PublicKey(raw.owner), MINT).toBase58();
    const state = (s: RawWithdrawal["status"], nonce: number): RequestState =>
      s === "Done" ? "enviado" : s === "Cancelled" ? "frenado" : nonce !== raw.secure_nonce ? "anulado" : "esperando";

    const retiros: PendingWithdrawal[] = [];
    wdKeys.forEach((k, i) => {
      const info = infos[i];
      const w = info ? decodeAccount<RawWithdrawal>("PendingWithdrawal", info.data) : null;
      if (!w) return;
      retiros.push({
        id: k.toBase58(),
        monto: fromUnits(w.amount),
        destino: this.named(w.destination, w.destination === ownerToken ? "Tu billetera" : "Cuenta de destino"),
        pedidoEl: this.chainIso(w.requested_at),
        saleEl: this.chainIso(w.executable_at),
        esperaCadenaSeg: Number(w.executable_at - w.requested_at),
        estado: state(w.status, w.secure_nonce),
        simulado: simulated.has(k.toBase58()),
      });
    });
    const cambios: ConfigChange[] = [];
    cfgKeys.forEach((k, i) => {
      const info = infos[wdKeys.length + i];
      const c = info ? decodeAccount<RawConfig>("PendingConfigChange", info.data) : null;
      if (!c) return;
      cambios.push({
        id: k.toBase58(),
        limiteDiario: c.new_daily_limit !== null ? fromUnits(c.new_daily_limit) : undefined,
        esperaSegundos: c.new_wait_seconds !== null ? Number(c.new_wait_seconds) : undefined,
        rescate: c.new_rescue ? this.named(c.new_rescue, "Nueva cuenta de rescate") : undefined,
        cambiaConfianza: c.change_guardian,
        confianza: c.change_guardian ? (c.new_guardian ? this.named(c.new_guardian, "Persona de confianza") : null) : undefined,
        pedidoEl: this.chainIso(c.requested_at),
        aplicaEl: this.chainIso(c.executable_at),
        estado:
          c.status === "Done" ? "aplicado" : c.status === "Cancelled" ? "cancelado" : c.secure_nonce !== raw.secure_nonce ? "anulado" : "esperando",
      });
    });

    const viewer = this.signer?.publicKey.toBase58();
    const profile = profileOf(raw.owner);
    const limite = fromUnits(raw.daily_limit);
    return {
      direccion: vaultKey.toBase58(),
      duena: { nombre: profile?.nombre ?? "", direccion: raw.owner },
      presetId: presetFromLimit(limite),
      limiteDiario: limite,
      esperaSegundos: Number(raw.wait_seconds),
      saldo: fromUnits(balance),
      gastadoHoy: fromUnits(raw.spent_in_window),
      ventanaInicio: this.chainIso(raw.window_start),
      rescate: this.named(raw.rescue, "Cuenta de rescate"),
      confianza: raw.guardian ? this.named(raw.guardian, "Persona de confianza") : undefined,
      alertas: profile?.alertas ?? { telegram: false, enPantalla: true },
      retiros,
      cambios,
      creadoEl: this.chainIso(raw.created_at),
      rol: viewer === raw.owner ? "duena" : viewer && viewer === raw.guardian ? "confianza" : "visita",
    };
  }

  private named(address: string, fallback: string): NamedAccount {
    const n = nameOf(address);
    return { nombre: n?.nombre || `${fallback} ${short(address)}`.trim(), direccion: address, registradaEl: n?.registradaEl };
  }

  private simulatedIds(): Set<string> {
    try {
      return new Set(JSON.parse(window.localStorage.getItem(SIMULATED) || "[]") as string[]);
    } catch {
      return new Set();
    }
  }

  private markSimulated(id: string) {
    const s = this.simulatedIds();
    s.add(id);
    try {
      window.localStorage.setItem(SIMULATED, JSON.stringify([...s]));
    } catch {}
  }

  private subscribeChain(v: VaultState) {
    if (this.subscribedTo === v.direccion) return;
    this.unsubscribeChain();
    this.subscribedTo = v.direccion;
    const vk = new PublicKey(v.direccion);
    let t: ReturnType<typeof setTimeout> | null = null;
    const ping = () => {
      if (t) clearTimeout(t);
      t = setTimeout(() => this.emit(), 400);
    };
    try {
      this.subs = [this.conn.onAccountChange(vk, ping, { commitment: "confirmed" }), this.conn.onAccountChange(ata(vk, MINT), ping, { commitment: "confirmed" })];
    } catch {
      this.subs = [];
    }
  }

  private unsubscribeChain() {
    for (const id of this.subs) void this.conn.removeAccountChangeListener(id).catch(() => {});
    this.subs = [];
    this.subscribedTo = "";
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  // ------------------------------------------------------------------ instructions

  private async ownVault(): Promise<{ key: PublicKey; raw: RawVault; balance: bigint }> {
    const s = this.requireSigner();
    const key = vaultPda(s.publicKey);
    const got = await this.fetchRawVault(key);
    if (!got) throw new VaultError("not_found");
    return { key, ...got };
  }

  async createVault(input: CreateVaultInput) {
    const s = this.requireSigner();
    const rescue = parseKey(input.rescate.direccion);
    const guardian = input.confianza ? parseKey(input.confianza.direccion) : null;
    if (rescue.equals(s.publicKey)) throw new VaultError("invalid_address", "La cuenta de rescate no puede ser esta misma billetera");
    if (guardian?.equals(s.publicKey)) throw new VaultError("invalid_address", "La persona de confianza no puede ser esta misma billetera");
    const now = new Date().toISOString();
    const owner = s.publicKey.toBase58();
    saveProfile(owner, { nombre: input.nombreDuena.trim(), alertas: input.alertas });
    saveName(rescue.toBase58(), input.rescate.nombre, now);
    saveName(ata(rescue, MINT).toBase58(), input.rescate.nombre, now);
    if (guardian && input.confianza) saveName(guardian.toBase58(), input.confianza.nombre, now);

    const vault = vaultPda(s.publicKey);
    const firma = await this.send([
      ix(
        "create_vault",
        [
          [s.publicKey, true, true],
          [MINT, false, false],
          [vault, false, true],
          [ata(vault, MINT), false, true],
          [TOKEN_PROGRAM_ID, false, false],
          [ATA_PROGRAM_ID, false, false],
          [SystemProgram.programId, false, false],
        ],
        {
          daily_limit: toUnits(PRESETS[input.presetId].limiteDiario),
          wait_seconds: BigInt(PRACTICE_WAIT_SECONDS),
          rescue,
          guardian,
        },
      ),
      // secure_all needs the rescue wallet's USDC account to exist already. Create it in this same transaction.
      createAtaIdempotentIx(s.publicKey, rescue, MINT),
    ]);
    const v = await this.getVault();
    if (!v) throw new VaultError("network", "El baúl se creó pero no pudimos leerlo todavía", firma);
    return { vault: v, firma };
  }

  async deposit(monto: number): Promise<Movement> {
    const s = this.requireSigner();
    const { key } = await this.ownVault();
    const w = await this.getWallet();
    if (w?.saldoUsdc !== null && w?.saldoUsdc !== undefined && w.saldoUsdc + 1e-9 < monto) throw new VaultError("insufficient_usdc");
    const firma = await this.send([
      ix(
        "deposit",
        [
          [s.publicKey, true, false],
          [key, false, false],
          [ata(key, MINT), false, true],
          [ata(s.publicKey, MINT), false, true],
          [TOKEN_PROGRAM_ID, false, false],
        ],
        { amount: toUnits(monto) },
      ),
    ]);
    return { id: firma, firma, tipo: "guardado", monto, creadoEl: new Date().toISOString(), quien: "Tú", red: "devnet" };
  }

  async withdrawSmall(monto: number): Promise<Movement> {
    const s = this.requireSigner();
    const { key } = await this.ownVault();
    const firma = await this.send([
      createAtaIdempotentIx(s.publicKey, s.publicKey, MINT),
      ix(
        "withdraw_small",
        [
          [s.publicKey, true, false],
          [key, false, true],
          [ata(key, MINT), false, true],
          [ata(s.publicKey, MINT), false, true],
          [TOKEN_PROGRAM_ID, false, false],
        ],
        { amount: toUnits(monto) },
      ),
    ]);
    return {
      id: firma,
      firma,
      tipo: "al_toque",
      monto,
      creadoEl: new Date().toISOString(),
      destino: { nombre: "Tu billetera", direccion: s.publicKey.toBase58() },
      quien: "Tú",
      red: "devnet",
    };
  }

  /** Large-withdrawal destination. A pasted USDC token account is used as-is; a wallet address becomes its ATA. */
  private async destinationFor(address: string): Promise<{ token: PublicKey; wallet: PublicKey | null }> {
    const k = parseKey(address);
    const info = await this.conn.getAccountInfo(k).catch((e) => {
      throw toVaultError(e);
    });
    if (info && info.owner.equals(TOKEN_PROGRAM_ID)) {
      const t = parseTokenAccount(info.data);
      if (!t || t.mint !== MINT.toBase58()) throw new VaultError("invalid_address", "Esa cuenta no es de USDC de prueba");
      return { token: k, wallet: null };
    }
    return { token: ata(k, MINT), wallet: k };
  }

  async requestWithdrawal(monto: number, destino: NamedAccount): Promise<PendingWithdrawal> {
    const s = this.requireSigner();
    const { key, raw, balance } = await this.ownVault();
    if (toUnits(monto) > balance) throw new VaultError("empty");
    const dest = await this.destinationFor(destino.direccion);
    if (dest.token.equals(ata(key, MINT))) throw new VaultError("invalid_address", "No puedes enviar al mismo baúl");
    const now = new Date().toISOString();
    saveName(destino.direccion, destino.nombre, now);
    saveName(dest.token.toBase58(), destino.nombre, now);
    const wd = withdrawalPda(key, raw.withdrawal_count);
    const ixs: TransactionInstruction[] = [];
    if (dest.wallet) ixs.push(createAtaIdempotentIx(s.publicKey, dest.wallet, MINT));
    ixs.push(
      ix(
        "request_withdrawal",
        [
          [s.publicKey, true, true],
          [key, false, true],
          [wd, false, true],
          [dest.token, false, false],
          [SystemProgram.programId, false, false],
        ],
        { amount: toUnits(monto) },
      ),
    );
    await this.send(ixs);
    const v = await this.getVault();
    const found = v?.retiros.find((r) => r.id === wd.toBase58());
    if (!found) throw new VaultError("network", "El pedido se envió; aparecerá en tu baúl en unos segundos");
    return found;
  }

  private async fetchWithdrawal(id: string): Promise<{ key: PublicKey; w: RawWithdrawal }> {
    await this.ready();
    const key = parseKey(id);
    const info = await this.conn.getAccountInfo(key).catch((e) => {
      throw toVaultError(e);
    });
    const w = info && info.owner.equals(PROGRAM_ID) ? decodeAccount<RawWithdrawal>("PendingWithdrawal", info.data) : null;
    if (!w) throw new VaultError("not_found");
    return { key, w };
  }

  async executeWithdrawal(id: string): Promise<Movement> {
    const s = this.requireSigner();
    const { key, w } = await this.fetchWithdrawal(id);
    const vault = new PublicKey(w.vault);
    const firma = await this.send([
      ix("execute_withdrawal", [
        [s.publicKey, true, false],
        [vault, false, false],
        [key, false, true],
        [ata(vault, MINT), false, true],
        [new PublicKey(w.destination), false, true],
        [TOKEN_PROGRAM_ID, false, false],
      ]),
    ]);
    return {
      id: firma,
      firma,
      tipo: "enviado",
      monto: fromUnits(w.amount),
      creadoEl: new Date().toISOString(),
      pedidoEl: this.chainIso(w.requested_at),
      destino: this.named(w.destination, "Cuenta de destino"),
      quien: "Tú",
      pedidoId: id,
      red: "devnet",
    };
  }

  async cancelWithdrawal(id: string): Promise<Movement> {
    const s = this.requireSigner();
    const { key, w } = await this.fetchWithdrawal(id);
    const firma = await this.send([
      ix("cancel_withdrawal", [
        [s.publicKey, true, false],
        [new PublicKey(w.vault), false, false],
        [key, false, true],
      ]),
    ]);
    return {
      id: firma,
      firma,
      tipo: "frenado",
      monto: fromUnits(w.amount),
      creadoEl: new Date().toISOString(),
      pedidoEl: this.chainIso(w.requested_at),
      destino: this.named(w.destination, "Cuenta de destino"),
      quien: this.quien(s.publicKey.toBase58(), w.vault),
      pedidoId: id,
      red: "devnet",
    };
  }

  async secureAll(vaultAddress?: string): Promise<Movement> {
    const s = this.requireSigner();
    const key = vaultAddress ? parseKey(vaultAddress) : vaultPda(s.publicKey);
    const got = await this.fetchRawVault(key);
    if (!got) throw new VaultError("not_found");
    if (got.balance === BigInt(0)) throw new VaultError("empty");
    const rescue = new PublicKey(got.raw.rescue);
    const firma = await this.send([
      createAtaIdempotentIx(s.publicKey, rescue, MINT),
      ix("secure_all", [
        [s.publicKey, true, false],
        [key, false, true],
        [ata(key, MINT), false, true],
        [ata(rescue, MINT), false, true],
        [TOKEN_PROGRAM_ID, false, false],
      ]),
    ]);
    return {
      id: firma,
      firma,
      tipo: "a_salvo",
      monto: fromUnits(got.balance),
      creadoEl: new Date().toISOString(),
      destino: this.named(got.raw.rescue, "Cuenta de rescate"),
      quien: this.quien(s.publicKey.toBase58(), key.toBase58()),
      red: "devnet",
    };
  }

  async changeRules(change: RulesChange): Promise<RulesChangeResult> {
    const s = this.requireSigner();
    const { key, raw } = await this.ownVault();
    const ixs: TransactionInstruction[] = [];
    const now = new Date().toISOString();
    let tighten = false;
    const params: Decoded = { daily_limit: null, wait_seconds: null, rescue: null, change_guardian: false, guardian: null };
    let loosen = false;

    if (change.presetId) {
      const limit = toUnits(PRESETS[change.presetId].limiteDiario);
      if (limit < raw.daily_limit) tighten = true;
      if (limit > raw.daily_limit) {
        params.daily_limit = limit;
        loosen = true;
      }
      if (tighten) {
        ixs.push(ix("tighten_config", [[s.publicKey, true, false], [key, false, true]], { new_daily_limit: limit, new_wait_seconds: null }));
      }
    }
    if (change.rescate) {
      const r = parseKey(change.rescate.direccion);
      if (r.equals(s.publicKey)) throw new VaultError("invalid_address", "La cuenta de rescate no puede ser esta misma billetera");
      saveName(r.toBase58(), change.rescate.nombre, now);
      saveName(ata(r, MINT).toBase58(), change.rescate.nombre, now);
      ixs.push(createAtaIdempotentIx(s.publicKey, r, MINT));
      params.rescue = r;
      loosen = true;
    }
    if (change.confianza !== undefined) {
      params.change_guardian = true;
      if (change.confianza) {
        const g = parseKey(change.confianza.direccion);
        if (g.equals(s.publicKey)) throw new VaultError("invalid_address", "La persona de confianza no puede ser esta misma billetera");
        saveName(g.toBase58(), change.confianza.nombre, now);
        params.guardian = g;
      }
      loosen = true;
    }
    let cfgKey: PublicKey | null = null;
    if (loosen) {
      cfgKey = configPda(key, raw.config_change_count);
      ixs.push(
        ix(
          "request_config_change",
          [
            [s.publicKey, true, true],
            [key, false, true],
            [cfgKey, false, true],
            [SystemProgram.programId, false, false],
          ],
          { params },
        ),
      );
    }
    if (ixs.length === 0) return { inmediato: false };
    const firma = await this.send(ixs);
    const v = await this.getVault();
    return { inmediato: tighten, cambio: cfgKey ? v?.cambios.find((c) => c.id === cfgKey!.toBase58()) : undefined, firma };
  }

  private async fetchConfig(id: string): Promise<{ key: PublicKey; c: RawConfig }> {
    await this.ready();
    const key = parseKey(id);
    const info = await this.conn.getAccountInfo(key).catch((e) => {
      throw toVaultError(e);
    });
    const c = info && info.owner.equals(PROGRAM_ID) ? decodeAccount<RawConfig>("PendingConfigChange", info.data) : null;
    if (!c) throw new VaultError("not_found");
    return { key, c };
  }

  async applyConfigChange(id: string): Promise<Movement> {
    const s = this.requireSigner();
    const { key, c } = await this.fetchConfig(id);
    const firma = await this.send([
      ix("apply_config_change", [
        [s.publicKey, true, false],
        [new PublicKey(c.vault), false, true],
        [key, false, true],
      ]),
    ]);
    return { id: firma, firma, tipo: "regla_aplicada", creadoEl: new Date().toISOString(), quien: "Tú", pedidoId: id, red: "devnet" };
  }

  async cancelConfigChange(id: string): Promise<Movement> {
    const s = this.requireSigner();
    const { key, c } = await this.fetchConfig(id);
    const firma = await this.send([
      ix("cancel_config_change", [
        [s.publicKey, true, false],
        [new PublicKey(c.vault), false, false],
        [key, false, true],
      ]),
    ]);
    return {
      id: firma,
      firma,
      tipo: "regla_cancelada",
      creadoEl: new Date().toISOString(),
      quien: this.quien(s.publicKey.toBase58(), c.vault),
      pedidoId: id,
      red: "devnet",
    };
  }

  async simulateIntruder(): Promise<PendingWithdrawal> {
    const s = this.requireSigner();
    if (s.kind !== "practica") throw new VaultError("not_allowed", "Solo en la billetera de práctica");
    const v = this.lastVault ?? (await this.getVault());
    if (!v) throw new VaultError("not_found");
    const libre = v.saldo - v.retiros.filter((r) => r.estado === "esperando").reduce((a, r) => a + r.monto, 0);
    if (libre <= 0) throw new VaultError("empty");
    const monto = Math.max(Math.min(libre, v.limiteDiario + 1), Math.floor(libre * 0.6 * 100) / 100);
    const stranger = Keypair.generate().publicKey;
    const wd = await this.requestWithdrawal(Math.min(monto, libre), { nombre: "Cuenta desconocida", direccion: stranger.toBase58() });
    this.markSimulated(wd.id);
    return { ...wd, simulado: true };
  }

  // ------------------------------------------------------------------ activity

  private quien(by: string, vault: string): string {
    const v = this.lastVault?.direccion === vault ? this.lastVault : null;
    if (v && by === v.duena.direccion) return "Tú";
    if (v?.confianza && by === v.confianza.direccion) return `${v.confianza.nombre}, tu persona de confianza`;
    if (this.signer && by === this.signer.publicKey.toBase58()) return "Tú";
    const n = nameOf(by);
    return n?.nombre ?? `Otra cuenta (${short(by)})`;
  }

  private movementsFrom(sig: string, logs: string[] | null | undefined, blockTime: number | null | undefined, owner: string): Movement[] {
    const when = blockTime ? new Date(blockTime * 1000).toISOString() : new Date().toISOString();
    const evs = eventsFromLogs(logs, PROGRAM_ID_STR);
    const out: Movement[] = [];
    evs.forEach((ev, i) => {
      const d = ev.data as Record<string, never>;
      const id = i === 0 ? sig : `${sig}:${i}`;
      const base = { id, firma: sig, creadoEl: when, red: "devnet" as const };
      const amt = (k: string) => fromUnits(d[k] as unknown as bigint);
      const who = (k: string) => {
        const by = d[k] as unknown as string;
        return by === owner ? "Tú" : this.quien(by, d.vault as unknown as string);
      };
      const t: Partial<Record<string, () => Movement>> = {
        VaultCreated: () => ({ ...base, tipo: "creado", quien: "Tú" }),
        Deposited: () => ({ ...base, tipo: "guardado", monto: amt("amount"), quien: who("depositor") }),
        SmallWithdrawal: () => ({
          ...base,
          tipo: "al_toque",
          monto: amt("amount"),
          destino: { nombre: "Tu billetera", direccion: owner },
          quien: "Tú",
        }),
        WithdrawalRequested: () => ({
          ...base,
          tipo: "pedido",
          monto: amt("amount"),
          destino: this.named(d.destination as unknown as string, "Cuenta de destino"),
          pedidoId: d.withdrawal as unknown as string,
          quien: "Tú",
        }),
        WithdrawalCancelled: () => {
          const r = this.lastVault?.retiros.find((x) => x.id === (d.withdrawal as unknown as string));
          return {
            ...base,
            tipo: "frenado",
            monto: amt("amount"),
            destino: r?.destino,
            pedidoEl: r?.pedidoEl,
            pedidoId: d.withdrawal as unknown as string,
            quien: who("cancelled_by"),
          };
        },
        WithdrawalExecuted: () => {
          const r = this.lastVault?.retiros.find((x) => x.id === (d.withdrawal as unknown as string));
          return {
            ...base,
            tipo: "enviado",
            monto: amt("amount"),
            destino: this.named(d.destination as unknown as string, "Cuenta de destino"),
            pedidoEl: r?.pedidoEl,
            pedidoId: d.withdrawal as unknown as string,
            quien: who("executed_by"),
          };
        },
        SecureAllTriggered: () => ({
          ...base,
          tipo: "a_salvo",
          monto: amt("amount"),
          destino: this.named(d.rescue as unknown as string, "Cuenta de rescate"),
          quien: who("triggered_by"),
        }),
        ConfigChangeRequested: () => ({ ...base, tipo: "regla_pedida", detalle: this.describeParams(d), pedidoId: d.change as unknown as string, quien: "Tú" }),
        ConfigChangeApplied: () => ({ ...base, tipo: "regla_aplicada", pedidoId: d.change as unknown as string, quien: who("applied_by") }),
        ConfigChangeCancelled: () => ({ ...base, tipo: "regla_cancelada", pedidoId: d.change as unknown as string, quien: who("cancelled_by") }),
        ConfigTightened: () => ({
          ...base,
          tipo: "regla_endurecida",
          detalle: `Al toque por día: $${fromUnits(d.daily_limit as unknown as bigint)}`,
          quien: "Tú",
        }),
      };
      const m = t[ev.name]?.();
      if (m) out.push(m as Movement & { tipo: MovementKind });
    });
    return out;
  }

  private describeParams(d: Record<string, never>): string {
    const parts: string[] = [];
    if (d.new_daily_limit !== null) parts.push(`al toque por día: $${fromUnits(d.new_daily_limit as unknown as bigint)}`);
    if (d.new_wait_seconds !== null) parts.push(`espera: ${Number(d.new_wait_seconds as unknown as bigint)} s`);
    if (d.new_rescue !== null) parts.push("nueva cuenta de rescate");
    if (d.change_guardian) parts.push(d.new_guardian !== null ? "nueva persona de confianza" : "quitar persona de confianza");
    const s = parts.join(" · ");
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  async getActivity(): Promise<Movement[]> {
    const s = this.signer;
    if (!s) return [];
    await this.ready();
    const vault = vaultPda(s.publicKey);
    const owner = s.publicKey.toBase58();
    let sigs: { signature: string; err: unknown; blockTime?: number | null }[];
    try {
      sigs = await this.conn.getSignaturesForAddress(vault, { limit: 25 });
    } catch (e) {
      throw toVaultError(e);
    }
    const ok = sigs.filter((x) => !x.err);
    const missing = ok.filter((x) => !this.txCache.has(x.signature)).map((x) => x.signature);
    // In batches, so the public RPC is not flooded.
    for (let i = 0; i < missing.length; i += 5) {
      const chunk = missing.slice(i, i + 5);
      const txs = await Promise.all(
        chunk.map((sig) =>
          this.conn.getTransaction(sig, { maxSupportedTransactionVersion: 0, commitment: "confirmed" }).catch(() => null),
        ),
      );
      txs.forEach((t, j) => {
        if (t) this.txCache.set(chunk[j], this.movementsFrom(chunk[j], t.meta?.logMessages, t.blockTime, owner));
      });
    }
    return ok.flatMap((x) => this.txCache.get(x.signature) ?? []).sort((a, b) => b.creadoEl.localeCompare(a.creadoEl));
  }

  async getReceipt(id: string): Promise<Movement | null> {
    const sig = id.split(":")[0];
    await this.ready();
    let list = this.txCache.get(sig);
    if (!list) {
      const t = await this.conn.getTransaction(sig, { maxSupportedTransactionVersion: 0, commitment: "confirmed" }).catch((e) => {
        throw toVaultError(e);
      });
      if (!t) return null;
      const owner = this.signer?.publicKey.toBase58() ?? "";
      list = this.movementsFrom(sig, t.meta?.logMessages, t.blockTime, owner);
      this.txCache.set(sig, list);
    }
    return list.find((m) => m.id === id) ?? list[0] ?? null;
  }

  // ------------------------------------------------------------------ test funds

  async fund(opts?: { usdc?: boolean }): Promise<FundResult> {
    const s = this.requireSigner();
    await this.ready();
    const result: FundResult = { sol: "ya_tenia", usdc: opts?.usdc ? "fallo" : "omitido" };
    const lamports = await this.conn.getBalance(s.publicKey).catch(() => 0);
    const needSol = lamports < 0.02 * 1e9;
    let faucetSaysOff = false;

    if (needSol) {
      result.sol = "fallo";
      // 1) Public devnet faucet.
      try {
        const sig = await this.conn.requestAirdrop(s.publicKey, 1e9);
        const bh = await this.conn.getLatestBlockhash("confirmed");
        await this.conn.confirmTransaction({ signature: sig, ...bh }, "confirmed");
        result.sol = "ok";
        result.firma = sig;
      } catch {
        // 2) Our own faucet (optional), only if the server has FAUCET_PRIVATE_KEY.
        const r = await this.callFaucet(s.publicKey.toBase58(), { sol: true, usdc: false });
        if (r.status === 404) faucetSaysOff = true;
        if (r.body?.sol === "ok") result.sol = "ok";
      }
    }
    if (opts?.usdc) {
      const r = await this.callFaucet(s.publicKey.toBase58(), { sol: false, usdc: true });
      if (r.status === 404) result.usdc = "apagado";
      else if (r.status === 429) throw new VaultError("faucet_limit");
      else if (r.body?.usdc === "ok") {
        result.usdc = "ok";
        result.firma = r.body.signature ?? result.firma;
      }
    }
    this.emit();
    if (result.sol === "fallo" && needSol) throw new VaultError("airdrop_limit", faucetSaysOff ? "faucet_off" : undefined);
    return result;
  }

  private async callFaucet(address: string, want: { sol: boolean; usdc: boolean }) {
    try {
      const res = await fetch("/api/faucet", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ address, ...want }),
        cache: "no-store",
      });
      const body = (await res.json().catch(() => null)) as { sol?: string; usdc?: string; signature?: string } | null;
      return { status: res.status, body };
    } catch {
      return { status: 0, body: null };
    }
  }

  rename(direccion: string, nombre: string) {
    saveName(direccion, nombre);
    try {
      saveName(ata(new PublicKey(direccion), MINT).toBase58(), nombre);
    } catch {}
    this.emit();
  }
}
