// Simulador local del baúl (NEXT_PUBLIC_VAULT_MODE=mock). Sin red y sin dinero.
// Sirve para desarrollar sin devnet y para capturas deterministas. Sigue las mismas reglas
// que el programa: límite por ventana de 24 h, espera de 60 s, solo la dueña saca al toque,
// poner a salvo deja sin efecto los pedidos anteriores.

import { DAY_SECONDS, PRACTICE_WAIT_SECONDS, PRESETS, presetFromLimit } from "./presets";
import { disponibleHoy, enEspera, VaultError, type FundResult, type VaultClient } from "./vault";
import type {
  ConfigChange,
  CreateVaultInput,
  Movement,
  MovementKind,
  NamedAccount,
  PendingWithdrawal,
  RulesChange,
  RulesChangeResult,
  VaultState,
  WalletInfo,
  WalletOption,
} from "./types";

const STORAGE_KEY = "awanta:simulador:v2";
const WALLET_KEY = "awanta:simulador:billetera";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const MOCK_ADDRESSES = {
  duena: "5tGkRw8YpZ2nVbq1Lc6mHx4JdUe9sTaNfQ7oPiWy3fA9",
  rescate: "9xQeWvG8Rk2mCbYt4HsDnL6pVaZu3JfEoXw1PiT57Kq2",
  confianza: "3hNbTq6WkY8sEzR2pVuX5cJaGmD4fLoK1iPwBeH9Lm1",
  desconocido: "8wPzKd3HqLm5Ry7TbVx2NcEa6JgUs9fXoZi4MhQkX4tR",
  baul: "Aw7nTaB4u1RgsE5cYkP9mVq2LhXdN6fZo3WiJr8Ue2Bd",
} as const;

interface Store {
  vault: VaultState | null;
  movimientos: Movement[];
  usdcBilletera: number;
}

function code(): string {
  const a = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
  let s = "";
  for (let i = 0; i < 12; i++) s += a[Math.floor(Math.random() * a.length)];
  return `SIM${s}`;
}

/** Baúl de ejemplo: Camila, Equilibrado, $2,140.50, un retiro grande esperando. */
export function seedDemo(now = Date.now()): Store {
  const iso = (t: number) => new Date(t).toISOString();
  const ayer = now - DAY_SECONDS * 1000;
  const pedido = now - 18_000;
  const rescate: NamedAccount = { nombre: "Mi Binance", direccion: MOCK_ADDRESSES.rescate, registradaEl: iso(ayer) };
  const vault: VaultState = {
    direccion: MOCK_ADDRESSES.baul,
    duena: { nombre: "Camila", direccion: MOCK_ADDRESSES.duena },
    presetId: "equilibrado",
    limiteDiario: 30,
    esperaSegundos: PRACTICE_WAIT_SECONDS,
    saldo: 2140.5,
    gastadoHoy: 0,
    ventanaInicio: iso(now - 3600_000),
    rescate,
    confianza: { nombre: "Rosa", direccion: MOCK_ADDRESSES.confianza, registradaEl: iso(ayer) },
    alertas: { telegram: false, enPantalla: true },
    retiros: [
      {
        id: "wd-demo-1",
        monto: 1000,
        destino: rescate,
        pedidoEl: iso(pedido),
        saleEl: iso(pedido + PRACTICE_WAIT_SECONDS * 1000),
        esperaCadenaSeg: PRACTICE_WAIT_SECONDS,
        estado: "esperando",
      },
    ],
    cambios: [],
    creadoEl: iso(ayer),
    rol: "duena",
  };
  const m = (id: string, tipo: MovementKind, t: number, extra: Partial<Movement> = {}): Movement => ({
    id,
    tipo,
    creadoEl: iso(t),
    quien: "Tú",
    red: "simulador",
    ...extra,
  });
  return {
    vault,
    usdcBilletera: 540,
    movimientos: [
      m("SIMpedido1", "pedido", pedido, { monto: 1000, destino: rescate, pedidoId: "wd-demo-1" }),
      m("SIMtoque1", "al_toque", now - 2 * 3600_000, { monto: 20, destino: { nombre: "Tu billetera", direccion: MOCK_ADDRESSES.duena } }),
      m("SIMguardado2", "guardado", now - 5 * 3600_000, { monto: 850 }),
      m("SIMguardado1", "guardado", ayer + 600_000, { monto: 1310.5 }),
      m("SIMcreado", "creado", ayer),
    ],
  };
}

export class MockVaultClient implements VaultClient {
  readonly mode = "mock" as const;
  private listeners = new Set<() => void>();
  private latency = 650;

  private read(): Store {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as Store;
    } catch {}
    return { vault: null, movimientos: [], usdcBilletera: 250 };
  }

  private write(s: Store) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    } catch {}
    this.listeners.forEach((l) => l());
  }

  private need(): Store & { vault: VaultState } {
    const s = this.read();
    if (!s.vault) throw new VaultError("not_found");
    return s as Store & { vault: VaultState };
  }

  private connected() {
    try {
      return window.localStorage.getItem(WALLET_KEY) === "1";
    } catch {
      return false;
    }
  }

  /** Solo simulador: carga el baúl de ejemplo (capturas, demo sin red). */
  seed() {
    try {
      window.localStorage.setItem(WALLET_KEY, "1");
    } catch {}
    this.write(seedDemo());
  }

  listWallets(): WalletOption[] {
    return [
      { id: "practica", nombre: "Billetera de práctica", tipo: "simulador" },
      { id: "std:Phantom", nombre: "Phantom", tipo: "externa" },
    ];
  }
  onWalletsChange() {
    return () => {};
  }
  async restore() {
    return this.getWallet();
  }
  async connect(): Promise<WalletInfo> {
    await sleep(700);
    try {
      window.localStorage.setItem(WALLET_KEY, "1");
    } catch {}
    this.listeners.forEach((l) => l());
    return (await this.getWallet())!;
  }
  async disconnect() {
    try {
      window.localStorage.removeItem(WALLET_KEY);
    } catch {}
    this.listeners.forEach((l) => l());
  }
  async reset() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(WALLET_KEY);
    } catch {}
    this.listeners.forEach((l) => l());
  }
  async getWallet(): Promise<WalletInfo | null> {
    if (!this.connected()) return null;
    return {
      direccion: MOCK_ADDRESSES.duena,
      nombre: "Billetera de práctica",
      tipo: "simulador",
      saldoUsdc: this.read().usdcBilletera,
      saldoSol: 1,
    };
  }

  private roll(v: VaultState): VaultState {
    const now = Date.now();
    if (now - new Date(v.ventanaInicio).getTime() >= DAY_SECONDS * 1000) {
      v = { ...v, gastadoHoy: 0, ventanaInicio: new Date(now).toISOString() };
    }
    // Los cambios de reglas vencidos no se aplican solos (como on-chain: alguien debe aplicarlos).
    return v;
  }

  async getVault() {
    if (!this.connected()) return null;
    const v = this.read().vault;
    return v ? this.roll(v) : null;
  }
  async getVaultAt(address: string) {
    const v = this.read().vault;
    if (!v || v.direccion !== address) return null;
    return this.roll(v);
  }

  private add(s: Store, m: Omit<Movement, "id" | "creadoEl" | "red">): Movement {
    const mov: Movement = { ...m, id: code(), creadoEl: new Date().toISOString(), red: "simulador" };
    s.movimientos = [mov, ...s.movimientos];
    return mov;
  }

  async createVault(input: CreateVaultInput) {
    await sleep(1200);
    const now = new Date().toISOString();
    const s = this.read();
    const p = PRESETS[input.presetId];
    s.vault = {
      direccion: MOCK_ADDRESSES.baul,
      duena: { nombre: input.nombreDuena, direccion: MOCK_ADDRESSES.duena },
      presetId: input.presetId,
      limiteDiario: p.limiteDiario,
      esperaSegundos: PRACTICE_WAIT_SECONDS,
      saldo: 0,
      gastadoHoy: 0,
      ventanaInicio: now,
      rescate: { ...input.rescate, registradaEl: now },
      confianza: input.confianza ? { ...input.confianza, registradaEl: now } : undefined,
      alertas: input.alertas,
      retiros: [],
      cambios: [],
      creadoEl: now,
      rol: "duena",
    };
    s.movimientos = [];
    this.add(s, { tipo: "creado", quien: "Tú" });
    this.write(s);
    return { vault: s.vault };
  }

  async deposit(monto: number) {
    await sleep(this.latency);
    const s = this.need();
    if (monto > s.usdcBilletera) throw new VaultError("insufficient_usdc");
    s.usdcBilletera -= monto;
    s.vault.saldo += monto;
    const m = this.add(s, { tipo: "guardado", monto, quien: "Tú" });
    this.write(s);
    return m;
  }

  async withdrawSmall(monto: number) {
    await sleep(this.latency);
    const s = this.need();
    s.vault = this.roll(s.vault);
    if (monto > disponibleHoy(s.vault)) throw new VaultError("over_daily_limit");
    s.vault.saldo -= monto;
    s.vault.gastadoHoy += monto;
    s.usdcBilletera += monto;
    const m = this.add(s, { tipo: "al_toque", monto, quien: "Tú", destino: { nombre: "Tu billetera", direccion: MOCK_ADDRESSES.duena } });
    this.write(s);
    return m;
  }

  private push(s: Store & { vault: VaultState }, monto: number, destino: NamedAccount, simulado = false) {
    if (monto <= 0 || monto > s.vault.saldo) throw new VaultError("empty");
    const now = Date.now();
    const wd: PendingWithdrawal = {
      id: `wd-${now.toString(36)}`,
      monto,
      destino: { ...destino, registradaEl: new Date(now).toISOString() },
      pedidoEl: new Date(now).toISOString(),
      saleEl: new Date(now + s.vault.esperaSegundos * 1000).toISOString(),
      esperaCadenaSeg: s.vault.esperaSegundos,
      estado: "esperando",
      simulado,
    };
    s.vault.retiros = [wd, ...s.vault.retiros];
    this.add(s, { tipo: "pedido", monto, destino: wd.destino, pedidoId: wd.id, quien: "Tú" });
    this.write(s);
    return wd;
  }

  async requestWithdrawal(monto: number, destino: NamedAccount) {
    await sleep(this.latency);
    return this.push(this.need(), monto, destino);
  }

  async simulateIntruder() {
    await sleep(300);
    const s = this.need();
    const libre = s.vault.saldo - enEspera(s.vault);
    if (libre <= 0) throw new VaultError("empty");
    return this.push(s, Math.min(1500, Math.floor(libre)), { nombre: "Cuenta desconocida", direccion: MOCK_ADDRESSES.desconocido }, true);
  }

  async executeWithdrawal(id: string) {
    await sleep(this.latency);
    const s = this.need();
    const wd = s.vault.retiros.find((r) => r.id === id);
    if (!wd) throw new VaultError("not_found");
    if (wd.estado !== "esperando") throw new VaultError(wd.estado === "anulado" ? "voided" : "not_pending");
    if (Date.now() < new Date(wd.saleEl).getTime()) throw new VaultError("not_ready");
    if (wd.monto > s.vault.saldo) throw new VaultError("empty");
    s.vault.saldo -= wd.monto;
    wd.estado = "enviado";
    const m = this.add(s, { tipo: "enviado", monto: wd.monto, destino: wd.destino, pedidoEl: wd.pedidoEl, pedidoId: id, quien: "Tú" });
    this.write(s);
    return m;
  }

  async cancelWithdrawal(id: string) {
    await sleep(this.latency);
    const s = this.need();
    const wd = s.vault.retiros.find((r) => r.id === id);
    if (!wd) throw new VaultError("not_found");
    if (wd.estado !== "esperando") throw new VaultError("not_pending");
    wd.estado = "frenado";
    const m = this.add(s, { tipo: "frenado", monto: wd.monto, destino: wd.destino, pedidoEl: wd.pedidoEl, pedidoId: id, quien: "Tú" });
    this.write(s);
    return m;
  }

  async secureAll() {
    await sleep(1200);
    const s = this.need();
    if (s.vault.saldo <= 0) throw new VaultError("empty");
    const monto = s.vault.saldo;
    s.vault.saldo = 0;
    s.vault.retiros = s.vault.retiros.map((r) => (r.estado === "esperando" ? { ...r, estado: "anulado" } : r));
    s.vault.cambios = s.vault.cambios.map((c) => (c.estado === "esperando" ? { ...c, estado: "anulado" } : c));
    const m = this.add(s, { tipo: "a_salvo", monto, destino: s.vault.rescate, quien: "Tú" });
    this.write(s);
    return m;
  }

  async changeRules(change: RulesChange): Promise<RulesChangeResult> {
    await sleep(this.latency);
    const s = this.need();
    const v = s.vault;
    let inmediato = false;
    const now = Date.now();
    const c: ConfigChange = {
      id: `cfg-${now.toString(36)}`,
      cambiaConfianza: false,
      pedidoEl: new Date(now).toISOString(),
      aplicaEl: new Date(now + v.esperaSegundos * 1000).toISOString(),
      estado: "esperando",
    };
    let loosen = false;
    if (change.presetId) {
      const limit = PRESETS[change.presetId].limiteDiario;
      if (limit < v.limiteDiario) {
        v.limiteDiario = limit;
        v.presetId = change.presetId;
        inmediato = true;
        this.add(s, { tipo: "regla_endurecida", detalle: `Al toque por día: $${limit}`, quien: "Tú" });
      } else if (limit > v.limiteDiario) {
        c.limiteDiario = limit;
        loosen = true;
      }
    }
    if (change.rescate) {
      c.rescate = change.rescate;
      loosen = true;
    }
    if (change.confianza !== undefined) {
      c.cambiaConfianza = true;
      c.confianza = change.confianza;
      loosen = true;
    }
    if (loosen) {
      v.cambios = [c, ...v.cambios];
      this.add(s, { tipo: "regla_pedida", pedidoId: c.id, quien: "Tú" });
    }
    this.write(s);
    return { inmediato, cambio: loosen ? c : undefined };
  }

  async applyConfigChange(id: string) {
    await sleep(this.latency);
    const s = this.need();
    const c = s.vault.cambios.find((x) => x.id === id);
    if (!c) throw new VaultError("not_found");
    if (c.estado !== "esperando") throw new VaultError("not_pending");
    if (Date.now() < new Date(c.aplicaEl).getTime()) throw new VaultError("not_ready");
    if (c.limiteDiario !== undefined) {
      s.vault.limiteDiario = c.limiteDiario;
      s.vault.presetId = presetFromLimit(c.limiteDiario);
    }
    if (c.rescate) s.vault.rescate = { ...c.rescate, registradaEl: new Date().toISOString() };
    if (c.cambiaConfianza) s.vault.confianza = c.confianza ?? undefined;
    c.estado = "aplicado";
    const m = this.add(s, { tipo: "regla_aplicada", pedidoId: id, quien: "Tú" });
    this.write(s);
    return m;
  }

  async cancelConfigChange(id: string) {
    await sleep(this.latency);
    const s = this.need();
    const c = s.vault.cambios.find((x) => x.id === id);
    if (!c) throw new VaultError("not_found");
    if (c.estado !== "esperando") throw new VaultError("not_pending");
    c.estado = "cancelado";
    const m = this.add(s, { tipo: "regla_cancelada", pedidoId: id, quien: "Tú" });
    this.write(s);
    return m;
  }

  async getActivity() {
    await sleep(250);
    return this.read().movimientos;
  }

  async getReceipt(id: string) {
    return this.read().movimientos.find((m) => m.id === id) ?? null;
  }

  async fund(opts?: { usdc?: boolean }): Promise<FundResult> {
    await sleep(800);
    const s = this.read();
    if (opts?.usdc) s.usdcBilletera += 100;
    this.write(s);
    return { sol: "ya_tenia", usdc: opts?.usdc ? "ok" : "omitido" };
  }

  rename(direccion: string, nombre: string) {
    const s = this.read();
    if (s.vault?.rescate.direccion === direccion) s.vault.rescate.nombre = nombre;
    if (s.vault?.confianza?.direccion === direccion) s.vault.confianza.nombre = nombre;
    this.write(s);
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
}
