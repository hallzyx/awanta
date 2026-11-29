// Web-side domain types, named the way the UI thinks about them.
// They mirror the program accounts (programs/awanta/src/state.rs). Amounts here are human
// USDC; on chain they are integers with 6 decimals. Field names stay in Spanish because
// they are the stored shape (`nombre`, `direccion`, `estado`). Do not rename them in passing.

export type PresetId = "tranquilo" | "equilibrado" | "estricto";

export interface Preset {
  id: PresetId;
  nombre: string;
  /** Instant daily limit, in USDC. This value is what create_vault writes on chain. */
  limiteDiario: number;
  /** Preset safety wait, in hours (12, 24, or 72). This client does not write these hours on chain; it writes 60 seconds and scales the clock. See lib/countdown.ts. */
  esperaHoras: number;
  /** Dial rotation in degrees: −60, 0, 60. Visual only. */
  giro: -60 | 0 | 60;
  frase: string;
  recomendado?: boolean;
}

/** A destination always has a human name. The full address is never the primary label. */
export interface NamedAccount {
  nombre: string;
  direccion: string;
  /** ISO timestamp of when this name was saved ("you chose it on 27 Nov"). */
  registradaEl?: string;
}

/** `anulado`: voided because secure-all ran afterwards and bumped the nonce. */
export type RequestState = "esperando" | "frenado" | "enviado" | "anulado";

export interface PendingWithdrawal {
  id: string;
  monto: number;
  destino: NamedAccount;
  pedidoEl: string;
  /** Chain `executable_at`. This, not the displayed hours, is when execute is allowed. */
  saleEl: string;
  /**
   * This withdrawal's real chain wait in seconds: executable_at − requested_at.
   * Optional for requests stored before the field existed; if missing, saleEl − pedidoEl is used.
   */
  esperaCadenaSeg?: number;
  estado: RequestState;
  /** True when the in-app rehearsal requested this withdrawal with the owner's own key. */
  simulado?: boolean;
}

export interface ConfigChange {
  id: string;
  limiteDiario?: number;
  esperaSegundos?: number;
  rescate?: NamedAccount;
  cambiaConfianza: boolean;
  confianza?: NamedAccount | null;
  pedidoEl: string;
  aplicaEl: string;
  estado: "esperando" | "aplicado" | "cancelado" | "anulado";
}

export type MovementKind =
  | "creado"
  | "guardado"
  | "al_toque"
  | "pedido"
  | "frenado"
  | "enviado"
  | "a_salvo"
  | "regla_pedida"
  | "regla_aplicada"
  | "regla_cancelada"
  | "regla_endurecida";

/** One vault movement. The same object is the receipt. */
export interface Movement {
  /** On devnet, the transaction signature. In the simulator, a local id. */
  id: string;
  tipo: MovementKind;
  monto?: number;
  creadoEl: string;
  destino?: NamedAccount;
  /** Who did it, in words ("You", "Rosa, your trusted person"). Stored, then translated at display time when it is a known phrase. */
  quien?: string;
  /** For withdrawals: when it was requested. */
  pedidoEl?: string;
  /** Short detail for rule changes. Written in Spanish by the client and translated for known phrases. */
  detalle?: string;
  /** Id of the related request (withdrawal or config change), used to link to its screen. */
  pedidoId?: string;
  /** Real devnet signature. Empty in the simulator. */
  firma?: string;
  red: "simulador" | "devnet";
}

export interface AlertChannels {
  telegram: boolean;
  enPantalla: boolean;
}

export type Rol = "duena" | "confianza" | "visita";

export interface VaultState {
  /** Vault address (the PDA). This is what the Telegram deep link carries, not the owner wallet. */
  direccion: string;
  duena: { nombre: string; direccion: string };
  presetId: PresetId | "personal";
  limiteDiario: number;
  esperaSegundos: number;
  saldo: number;
  /** Amount already withdrawn instantly in the current 24 h window. */
  gastadoHoy: number;
  ventanaInicio: string;
  rescate: NamedAccount;
  confianza?: NamedAccount;
  alertas: AlertChannels;
  retiros: PendingWithdrawal[];
  cambios: ConfigChange[];
  creadoEl: string;
  /** Who is looking: the owner, their trusted person, or someone else. */
  rol: Rol;
}

export type WalletKind = "practica" | "externa" | "simulador";

export interface WalletInfo {
  direccion: string;
  nombre: string;
  tipo: WalletKind;
  icono?: string;
  /** Test USDC sitting in the wallet, available to deposit. null means the balance could not be read. */
  saldoUsdc: number | null;
  /** Devnet SOL used to pay fees. null in the simulator. */
  saldoSol: number | null;
}

export interface WalletOption {
  id: string;
  nombre: string;
  tipo: WalletKind;
  icono?: string;
}

export interface CreateVaultInput {
  nombreDuena: string;
  presetId: PresetId;
  rescate: NamedAccount;
  confianza?: NamedAccount;
  alertas: AlertChannels;
}

export interface RulesChange {
  presetId?: PresetId;
  rescate?: NamedAccount;
  /** undefined: leave it · null: remove the trusted person · account: replace them. */
  confianza?: NamedAccount | null;
}

export interface RulesChangeResult {
  /** What was applied immediately (a tightening). */
  inmediato: boolean;
  /** What is waiting (a loosening). */
  cambio?: ConfigChange;
  firma?: string;
}
