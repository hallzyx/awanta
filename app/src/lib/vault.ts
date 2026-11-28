// Capa de conexión con el baúl.
//
// La UI solo habla con `VaultClient`. Hoy existe una implementación simulada
// (`MockVaultClient`) que guarda todo en el navegador. Para conectar el programa
// Anchor en devnet, otro módulo debe implementar esta misma interfaz
// (p. ej. `AnchorVaultClient` con @solana/wallet-adapter + @coral-xyz/anchor)
// y devolverlo desde `getVaultClient()` cuando NEXT_PUBLIC_VAULT_MODE === "devnet".
//
// Correspondencia con las instrucciones del programa (PRD §12.2):
//   createVault        → create_vault
//   deposit            → deposit
//   withdrawSmall      → withdraw_small        (solo hacia la cuenta de la dueña)
//   requestWithdrawal  → request_withdrawal    (executable_at = ahora + espera)
//   executeWithdrawal  → execute_withdrawal    (cualquiera, tras la espera)
//   cancelWithdrawal   → cancel_withdrawal     (dueña o persona de confianza)
//   secureAll          → secure_all            (todo a la cuenta de rescate)

import { DAY_SECONDS, MOCK_ADDRESSES, MOCK_WALLET, PRACTICE_WAIT_SECONDS, PRESETS, seedDemoVault } from "./mock";
import type {
  CreateVaultInput,
  NamedAccount,
  PendingWithdrawal,
  Receipt,
  ReceiptKind,
  VaultState,
  WalletInfo,
} from "./types";

export type VaultMode = "mock" | "devnet";

/** Errores con significado para la UI. `rejected` (código 4001 de Phantom) NO es un error: "No pasa nada…". */
export type VaultErrorCode =
  | "rejected"
  | "no_wallet"
  | "wrong_network"
  | "network"
  | "insufficient_sol"
  | "over_daily_limit"
  | "not_ready"
  | "not_found"
  | "empty";

export class VaultError extends Error {
  constructor(
    public code: VaultErrorCode,
    message?: string,
  ) {
    super(message ?? code);
    this.name = "VaultError";
  }
}

export interface VaultClient {
  readonly mode: VaultMode;
  /** Pide a la app de pagos (Phantom) que se conecte. */
  connect(): Promise<WalletInfo>;
  disconnect(): Promise<void>;
  getWallet(): Promise<WalletInfo | null>;
  /** Estado del baúl de la persona conectada, o null si todavía no tiene. */
  getVault(): Promise<VaultState | null>;
  createVault(input: CreateVaultInput): Promise<VaultState>;
  deposit(monto: number): Promise<Receipt>;
  /** Retiro chico, dentro del límite del día; sale al instante a la app de pagos. */
  withdrawSmall(monto: number): Promise<Receipt>;
  /** Retiro grande: queda en espera hasta `saleEl`. */
  requestWithdrawal(monto: number, destino: Omit<NamedAccount, "registradaEl">): Promise<PendingWithdrawal>;
  executeWithdrawal(id: string): Promise<Receipt>;
  cancelWithdrawal(id: string): Promise<Receipt>;
  secureAll(): Promise<Receipt>;
  getReceipt(id: string): Promise<Receipt | null>;
  /** Escucha cambios (en real: suscripción a la cuenta / eventos del programa). */
  subscribe(listener: () => void): () => void;

  // --- Solo Modo práctica simulado ---
  /** Carga el baúl de ejemplo de "Probar sin dinero". */
  loadDemo(): Promise<VaultState>;
  /** Simula que otra persona con tu llave pide un retiro grande. */
  simulateIntruder(): Promise<PendingWithdrawal>;
  reset(): Promise<void>;
}

/**
 * Espera de seguridad efectiva en segundos. En Modo práctica (mock y devnet) dura 60 s;
 * fuera de práctica sería la del preset. La implementación real debe leer `executable_at` de la cadena.
 */
export function effectiveWaitSeconds(presetHoras: number, practica = true): number {
  return practica ? PRACTICE_WAIT_SECONDS : presetHoras * 3600;
}

/** Lo que aún puede salir al instante hoy. */
export function disponibleHoy(v: VaultState, now = Date.now()): number {
  const limite = PRESETS[v.presetId].limiteDiario;
  const ventanaVencida = now - new Date(v.ventanaInicio).getTime() > DAY_SECONDS * 1000;
  const gastado = ventanaVencida ? 0 : v.gastadoHoy;
  return Math.max(0, Math.min(limite - gastado, v.saldo));
}

/** Lo que ya está comprometido en retiros en espera. */
export function enEspera(v: VaultState): number {
  return v.retiros.filter((r) => r.estado === "esperando").reduce((a, r) => a + r.monto, 0);
}

// ---------------------------------------------------------------------------
// Implementación simulada (localStorage). Sin red, sin dinero real.
// ---------------------------------------------------------------------------

const STORAGE_KEY = "awanta:practica:v1";
const WALLET_KEY = "awanta:practica:wallet";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function makeCode(tipo: ReceiptKind): string {
  const alphabet = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
  let s = "";
  for (let i = 0; i < 10; i++) s += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `AWT-${tipo.slice(0, 3).toUpperCase()}-${s}`;
}

class MockVaultClient implements VaultClient {
  readonly mode = "mock" as const;
  private listeners = new Set<() => void>();
  private latency = 700;

  private read(): VaultState | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as VaultState) : null;
    } catch {
      return null;
    }
  }

  private write(v: VaultState | null) {
    try {
      if (v) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(v));
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* navegación privada: el estado vive solo en memoria de esta pestaña */
    }
    this.listeners.forEach((l) => l());
  }

  private require(): VaultState {
    const v = this.read();
    if (!v) throw new VaultError("not_found", "No hay baúl de práctica");
    return this.rollWindow(v);
  }

  private rollWindow(v: VaultState): VaultState {
    if (Date.now() - new Date(v.ventanaInicio).getTime() > DAY_SECONDS * 1000) {
      return { ...v, gastadoHoy: 0, ventanaInicio: new Date().toISOString() };
    }
    return v;
  }

  private addReceipt(v: VaultState, r: Omit<Receipt, "id" | "creadoEl" | "simulado">): [VaultState, Receipt] {
    const receipt: Receipt = { ...r, id: makeCode(r.tipo), creadoEl: new Date().toISOString(), simulado: true };
    return [{ ...v, recibos: [receipt, ...v.recibos] }, receipt];
  }

  async connect(): Promise<WalletInfo> {
    await sleep(900);
    try {
      window.localStorage.setItem(WALLET_KEY, "1");
    } catch {}
    return MOCK_WALLET;
  }

  async disconnect() {
    try {
      window.localStorage.removeItem(WALLET_KEY);
    } catch {}
  }

  async getWallet(): Promise<WalletInfo | null> {
    try {
      return window.localStorage.getItem(WALLET_KEY) ? MOCK_WALLET : null;
    } catch {
      return null;
    }
  }

  async getVault() {
    const v = this.read();
    return v ? this.rollWindow(v) : null;
  }

  async createVault(input: CreateVaultInput): Promise<VaultState> {
    await sleep(1200);
    const now = new Date().toISOString();
    const v: VaultState = {
      duena: { nombre: input.nombreDuena, direccion: MOCK_WALLET.direccion },
      presetId: input.presetId,
      saldo: 0,
      gastadoHoy: 0,
      ventanaInicio: now,
      rescate: { ...input.rescate, registradaEl: now },
      confianza: input.confianza ? { ...input.confianza, registradaEl: now } : undefined,
      alertas: input.alertas,
      retiros: [],
      recibos: [],
      creadoEl: now,
    };
    this.write(v);
    return v;
  }

  async deposit(monto: number): Promise<Receipt> {
    await sleep(this.latency);
    const v = this.require();
    const [next, r] = this.addReceipt({ ...v, saldo: v.saldo + monto }, {
      tipo: "guardado",
      monto,
      quien: `Tú (${v.duena.nombre})`,
    });
    this.write(next);
    return r;
  }

  async withdrawSmall(monto: number): Promise<Receipt> {
    await sleep(this.latency);
    const v = this.require();
    if (monto > disponibleHoy(v)) throw new VaultError("over_daily_limit");
    const [next, r] = this.addReceipt(
      { ...v, saldo: v.saldo - monto, gastadoHoy: v.gastadoHoy + monto },
      {
        tipo: "enviado",
        monto,
        destino: { nombre: "Tu app de pagos", direccion: v.duena.direccion },
        quien: `Tú (${v.duena.nombre})`,
      },
    );
    this.write(next);
    return r;
  }

  async requestWithdrawal(monto: number, destino: Omit<NamedAccount, "registradaEl">) {
    await sleep(this.latency);
    const v = this.require();
    return this.pushWithdrawal(v, monto, destino, "duena");
  }

  private pushWithdrawal(
    v: VaultState,
    monto: number,
    destino: Omit<NamedAccount, "registradaEl">,
    pedidoPor: PendingWithdrawal["pedidoPor"],
  ) {
    if (monto > v.saldo - enEspera(v)) throw new VaultError("empty");
    const now = Date.now();
    const wd: PendingWithdrawal = {
      id: `wd-${now.toString(36)}`,
      monto,
      destino: { ...destino, registradaEl: new Date(now).toISOString() },
      pedidoEl: new Date(now).toISOString(),
      saleEl: new Date(now + effectiveWaitSeconds(PRESETS[v.presetId].esperaHoras) * 1000).toISOString(),
      estado: "esperando",
      pedidoPor,
    };
    this.write({ ...v, retiros: [wd, ...v.retiros] });
    return wd;
  }

  async simulateIntruder() {
    await sleep(300);
    const v = this.require();
    const libre = v.saldo - enEspera(v);
    const monto = Math.min(1500, Math.floor(libre));
    if (monto <= 0) throw new VaultError("empty");
    return this.pushWithdrawal(v, monto, { nombre: "Cuenta nueva", direccion: MOCK_ADDRESSES.desconocido }, "desconocido");
  }

  async executeWithdrawal(id: string): Promise<Receipt> {
    await sleep(this.latency);
    const v = this.require();
    const wd = v.retiros.find((r) => r.id === id);
    if (!wd) throw new VaultError("not_found");
    if (wd.estado !== "esperando" || Date.now() < new Date(wd.saleEl).getTime()) throw new VaultError("not_ready");
    const [withReceipt, r] = this.addReceipt(v, {
      tipo: "enviado",
      monto: wd.monto,
      destino: { nombre: wd.destino.nombre, direccion: wd.destino.direccion },
      pedidoEl: wd.pedidoEl,
      quien: wd.pedidoPor === "duena" ? `Tú (${v.duena.nombre})` : "Otra persona con acceso a tu cuenta",
    });
    this.write({
      ...withReceipt,
      saldo: v.saldo - wd.monto,
      retiros: v.retiros.map((x) =>
        x.id === id ? { ...x, estado: "enviado", cerradoEl: r.creadoEl, reciboId: r.id } : x,
      ),
    });
    return r;
  }

  async cancelWithdrawal(id: string): Promise<Receipt> {
    await sleep(this.latency);
    const v = this.require();
    const wd = v.retiros.find((r) => r.id === id);
    if (!wd) throw new VaultError("not_found");
    if (wd.estado !== "esperando") throw new VaultError("not_ready");
    const quien = `Tú (${v.duena.nombre})`;
    const [withReceipt, r] = this.addReceipt(v, {
      tipo: "frenado",
      monto: wd.monto,
      destino: { nombre: wd.destino.nombre, direccion: wd.destino.direccion },
      pedidoEl: wd.pedidoEl,
      quien,
    });
    this.write({
      ...withReceipt,
      retiros: v.retiros.map((x) =>
        x.id === id ? { ...x, estado: "frenado", frenadoPor: quien, cerradoEl: r.creadoEl, reciboId: r.id } : x,
      ),
    });
    return r;
  }

  async secureAll(): Promise<Receipt> {
    await sleep(1400);
    const v = this.require();
    if (v.saldo <= 0) throw new VaultError("empty");
    const now = new Date().toISOString();
    const [withReceipt, r] = this.addReceipt(v, {
      tipo: "a_salvo",
      monto: v.saldo,
      destino: { nombre: v.rescate.nombre, direccion: v.rescate.direccion },
      quien: `Tú (${v.duena.nombre})`,
    });
    this.write({
      ...withReceipt,
      saldo: 0,
      // Poner todo a salvo deja sin efecto los retiros en espera: ya no hay plata que sacar.
      retiros: v.retiros.map((x) =>
        x.estado === "esperando" ? { ...x, estado: "frenado", frenadoPor: "Poner todo a salvo", cerradoEl: now } : x,
      ),
    });
    return r;
  }

  async getReceipt(id: string) {
    const v = this.read();
    return v?.recibos.find((r) => r.id === id) ?? null;
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      this.listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  async loadDemo() {
    await sleep(400);
    try {
      window.localStorage.setItem(WALLET_KEY, "1");
    } catch {}
    const v = seedDemoVault();
    this.write(v);
    return v;
  }

  async reset() {
    this.write(null);
    await this.disconnect();
  }
}

let client: VaultClient | null = null;

/** Punto único de entrada. Cambiar aquí cuando exista la implementación devnet. */
export function getVaultClient(): VaultClient {
  if (!client) client = new MockVaultClient();
  return client;
}
