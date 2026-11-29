// The only API the screens talk to. `VaultClient` hides whether the vault is the devnet
// program or the in-browser simulator.
//
//  - `AnchorVaultClient` (src/lib/anchor-client.ts): the real program on devnet. Signs with a
//    Wallet Standard wallet, or with the temporary in-browser practice key (not offered in the UI).
//  - `MockVaultClient` (src/lib/mock-client.ts): local simulator, no network. Selected only when
//    NEXT_PUBLIC_VAULT_MODE=mock.
//
// Method → program instruction (programs/awanta/README.md):
//   createVault        → create_vault (+ creates the rescue wallet's USDC token account)
//   deposit            → deposit
//   withdrawSmall      → withdraw_small        (only to a token account the owner holds)
//   requestWithdrawal  → request_withdrawal    (executable_at = now + vault.wait_seconds)
//   executeWithdrawal  → execute_withdrawal    (anyone, after the wait)
//   cancelWithdrawal   → cancel_withdrawal     (owner or trusted person)
//   secureAll          → secure_all            (entire balance to the rescue account)
//   changeRules        → tighten_config (stricter, immediate) and/or request_config_change (looser, waits)
//   applyConfigChange  → apply_config_change
//   cancelConfigChange → cancel_config_change

import { VAULT_MODE, type VaultMode } from "./solana/config";
import { DAY_SECONDS } from "./presets";
import type {
  ConfigChange,
  CreateVaultInput,
  Movement,
  NamedAccount,
  PendingWithdrawal,
  RulesChange,
  RulesChangeResult,
  VaultState,
  WalletInfo,
  WalletOption,
} from "./types";

export type { VaultMode };

/** Errores con significado para la UI. `rejected` no es un error: «No pasa nada…». */
export type VaultErrorCode =
  | "rejected"
  | "no_wallet"
  | "wrong_network"
  | "network"
  | "rate_limited"
  | "insufficient_sol"
  | "insufficient_usdc"
  | "over_daily_limit"
  | "not_ready"
  | "not_pending"
  | "voided"
  | "not_found"
  | "not_allowed"
  | "empty"
  | "invalid_address"
  | "faucet_off"
  | "faucet_limit"
  | "airdrop_limit"
  | "unknown";

export class VaultError extends Error {
  constructor(
    public code: VaultErrorCode,
    message?: string,
    /** Transaction signature, if one was sent before the error. */
    public signature?: string,
  ) {
    super(message ?? code);
    this.name = "VaultError";
  }
}

const CALMA = new Set<VaultErrorCode>(["rejected", "no_wallet", "not_ready", "not_pending", "voided", "empty", "faucet_off", "faucet_limit"]);

export function vaultErrorCode(e: unknown): VaultErrorCode {
  return e instanceof VaultError ? e.code : "unknown";
}

export function vaultErrorTone(e: unknown): "calma" | "error" {
  return CALMA.has(vaultErrorCode(e)) ? "calma" : "error";
}

/** Fallback explanation when no dictionary is in scope. Screens use the i18n strings instead. */
export function explainError(e: unknown): { titulo: string; detalle: string; tono: "calma" | "error" } {
  const code: VaultErrorCode = vaultErrorCode(e);
  switch (code) {
    case "rejected":
      return { titulo: "No pasa nada.", detalle: "Cancelaste en tu billetera. Tu plata no se movió.", tono: "calma" };
    case "no_wallet":
      return { titulo: "Primero conecta tu billetera.", detalle: "O entra con la billetera de práctica para probar sin plata real.", tono: "calma" };
    case "wrong_network":
      return { titulo: "Esta app solo funciona en devnet.", detalle: "Revisa la configuración del RPC. No se envió nada.", tono: "error" };
    case "network":
      return { titulo: "No pudimos hablar con la red.", detalle: "Revisa tu conexión e inténtalo otra vez. Si se envió algo, aparecerá en Movimientos.", tono: "error" };
    case "rate_limited":
      return { titulo: "La red de prueba está saturada.", detalle: "Espera unos segundos y vuelve a intentarlo. Tu plata no se movió.", tono: "error" };
    case "insufficient_sol":
      return { titulo: "Te falta SOL de prueba para el costo.", detalle: "Cada operación cuesta menos de 1 centavo en SOL de devnet. Pide SOL de prueba en Cuenta.", tono: "error" };
    case "insufficient_usdc":
      return { titulo: "No te alcanza el USDC de prueba.", detalle: "Pide USDC de prueba o elige un monto menor.", tono: "error" };
    case "over_daily_limit":
      return { titulo: "Eso pasa tu límite de hoy.", detalle: "Lo que pasa del límite espera. Pídelo como retiro con espera.", tono: "error" };
    case "not_ready":
      return { titulo: "Todavía está esperando.", detalle: "Podrás enviarlo cuando termine la cuenta regresiva.", tono: "calma" };
    case "not_pending":
      return { titulo: "Ese pedido ya se cerró.", detalle: "Ya salió o ya se frenó. Mira el detalle en Movimientos.", tono: "calma" };
    case "voided":
      return { titulo: "Ese pedido quedó sin efecto.", detalle: "Se pidió antes de poner todo a salvo. Si lo necesitas, pídelo de nuevo.", tono: "calma" };
    case "not_found":
      return { titulo: "No encontramos ese baúl o pedido.", detalle: "Revisa el enlace o vuelve a tu baúl.", tono: "error" };
    case "not_allowed":
      return { titulo: "Esta billetera no puede hacer eso.", detalle: "Solo la dueña o su persona de confianza pueden frenar o poner a salvo.", tono: "error" };
    case "empty":
      return { titulo: "No hay saldo para eso.", detalle: "Guarda plata de prueba primero.", tono: "calma" };
    case "invalid_address":
      return { titulo: "Esa dirección no es válida.", detalle: "Cópiala completa desde tu otra billetera o exchange (32 a 44 caracteres).", tono: "error" };
    case "faucet_off":
      return {
        titulo: "El grifo de USDC de prueba no está activo aquí.",
        detalle: "Pide USDC de prueba al equipo de Awanta o envíalo desde otra billetera de devnet a tu dirección.",
        tono: "calma",
      };
    case "faucet_limit":
      return { titulo: "Ya pediste hace poco.", detalle: "El grifo da una vez cada 10 minutos por cuenta. Vuelve a intentarlo más tarde.", tono: "calma" };
    case "airdrop_limit":
      return {
        titulo: "No pudimos conseguir SOL de prueba.",
        detalle: "El grifo público de devnet no respondió. Pide SOL de prueba en faucet.solana.com con tu dirección (está en Cuenta) y vuelve a intentarlo.",
        tono: "error",
      };
    default:
      return { titulo: "Algo no salió.", detalle: "Tu plata no se movió. Inténtalo otra vez en un momento.", tono: "error" };
  }
}

export interface FundResult {
  sol: "ok" | "ya_tenia" | "fallo";
  usdc: "ok" | "fallo" | "apagado" | "omitido";
  firma?: string;
}

export interface VaultClient {
  readonly mode: VaultMode;
  /** Wallets that can sign in: the practice key and whatever Wallet Standard reported. The connect sheet shows only the external ones. */
  listWallets(): WalletOption[];
  onWalletsChange(cb: () => void): () => void;
  /** Silently reconnects the last wallet used, when the browser still has it. */
  restore(): Promise<WalletInfo | null>;
  connect(walletId: string): Promise<WalletInfo>;
  disconnect(): Promise<void>;
  getWallet(): Promise<WalletInfo | null>;
  /** Vault of the connected wallet, or null if this wallet has not created one. */
  getVault(): Promise<VaultState | null>;
  /** Someone else's vault (Telegram link, or the trusted person opening it). */
  getVaultAt(address: string): Promise<VaultState | null>;
  createVault(input: CreateVaultInput): Promise<{ vault: VaultState; firma?: string }>;
  deposit(monto: number): Promise<Movement>;
  /** Instant withdrawal, inside today's remaining limit. Lands only in the owner's own token account. */
  withdrawSmall(monto: number): Promise<Movement>;
  /** Large withdrawal. Nothing moves until `saleEl` (`executable_at`). */
  requestWithdrawal(monto: number, destino: NamedAccount): Promise<PendingWithdrawal>;
  executeWithdrawal(id: string, vaultAddress?: string): Promise<Movement>;
  cancelWithdrawal(id: string, vaultAddress?: string): Promise<Movement>;
  secureAll(vaultAddress?: string): Promise<Movement>;
  changeRules(change: RulesChange): Promise<RulesChangeResult>;
  applyConfigChange(id: string): Promise<Movement>;
  cancelConfigChange(id: string): Promise<Movement>;
  getActivity(): Promise<Movement[]>;
  getReceipt(id: string): Promise<Movement | null>;
  /** Asks devnet for SOL, and for test USDC when the optional faucet is on. */
  fund(opts?: { usdc?: boolean }): Promise<FundResult>;
  /** Renames an account in this browser only. The chain stores the pubkey, not the name. */
  rename(direccion: string, nombre: string): void;
  /** Subscribes to changes. On devnet that is an account subscription on the vault. */
  subscribe(listener: () => void): () => void;
  /** Dev-only: a large withdrawal requested with the owner's own key, so the stop gesture can be rehearsed. Not shown in the UI. */
  simulateIntruder(): Promise<PendingWithdrawal>;
  /** Ends the session. `olvidarPractica` also deletes the in-browser practice key. */
  reset(opts?: { olvidarPractica?: boolean }): Promise<void>;
}

/** What can still leave instantly today: min(remaining daily limit, balance not already reserved). */
export function disponibleHoy(v: VaultState, now = Date.now()): number {
  const vencida = now - new Date(v.ventanaInicio).getTime() >= DAY_SECONDS * 1000;
  const gastado = vencida ? 0 : v.gastadoHoy;
  return Math.max(0, Math.min(v.limiteDiario - gastado, v.saldo - enEspera(v)));
}

/** Sum of withdrawal requests that are still waiting. */
export function enEspera(v: VaultState): number {
  return v.retiros.filter((r) => r.estado === "esperando").reduce((a, r) => a + r.monto, 0);
}

/** Worst case today if the owner's key is stolen: whatever can still leave instantly. */
export function riesgoHoy(v: VaultState, now = Date.now()): number {
  const vencida = now - new Date(v.ventanaInicio).getTime() >= DAY_SECONDS * 1000;
  return Math.max(0, Math.min(v.limiteDiario - (vencida ? 0 : v.gastadoHoy), v.saldo));
}

export function pendingChanges(v: VaultState): ConfigChange[] {
  return v.cambios.filter((c) => c.estado === "esperando");
}

let client: Promise<VaultClient> | null = null;

/** Single entry. The devnet client is imported lazily so the landing page does not download it. */
export function getVaultClient(): Promise<VaultClient> {
  if (!client) {
    client =
      VAULT_MODE === "mock"
        ? import("./mock-client").then((m) => new m.MockVaultClient())
        : import("./anchor-client").then((m) => new m.AnchorVaultClient());
  }
  return client;
}
