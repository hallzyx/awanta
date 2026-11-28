// Tipos de dominio de Awanta (lado web), en lenguaje de la UI.
// Reflejan las cuentas del programa (programs/awanta/src/state.rs). Montos en USDC «humanos»;
// on-chain son enteros con 6 decimales.

export type PresetId = "tranquilo" | "equilibrado" | "estricto";

export interface Preset {
  id: PresetId;
  nombre: string;
  /** Lo que puede salir al toque por día (USDC). */
  limiteDiario: number;
  /** Espera de seguridad con plata real (horas). En Modo práctica dura 60 s. */
  esperaHoras: number;
  /** Giro de la perilla en grados: −60 · 0 · 60. */
  giro: -60 | 0 | 60;
  frase: string;
  recomendado?: boolean;
}

/** Un destino siempre tiene nombre humano. La dirección completa nunca va en primer nivel. */
export interface NamedAccount {
  nombre: string;
  direccion: string;
  /** ISO: cuándo se registró («la elegiste el 27 nov»). */
  registradaEl?: string;
}

/** `anulado`: quedó sin efecto porque después se puso todo a salvo. */
export type RequestState = "esperando" | "frenado" | "enviado" | "anulado";

export interface PendingWithdrawal {
  id: string;
  monto: number;
  destino: NamedAccount;
  pedidoEl: string;
  /** executable_at de la cadena: la fuente de verdad para la cuenta regresiva. */
  saleEl: string;
  /**
   * Espera real de este retiro en la cadena (s): executable_at − requested_at. Opcional por
   * compatibilidad (pedidos guardados antes); si falta, se calcula de `saleEl − pedidoEl`.
   */
  esperaCadenaSeg?: number;
  estado: RequestState;
  /** Modo práctica: lo pidió la simulación «alguien entró a tu cuenta». */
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

/** Un movimiento del baúl. También es su recibo. */
export interface Movement {
  /** En devnet: la firma de la transacción. En el simulador: un código local. */
  id: string;
  tipo: MovementKind;
  monto?: number;
  creadoEl: string;
  destino?: NamedAccount;
  /** Quién lo hizo, en palabras («Tú», «Rosa, tu persona de confianza»). */
  quien?: string;
  /** Para retiros: cuándo se pidió. */
  pedidoEl?: string;
  /** Detalle corto para cambios de reglas («Límite al toque: $10»). */
  detalle?: string;
  /** Cuenta del pedido relacionado (retiro o cambio), para enlazar al detalle. */
  pedidoId?: string;
  /** Firma real (devnet). Vacía en el simulador. */
  firma?: string;
  red: "simulador" | "devnet";
}

export interface AlertChannels {
  telegram: boolean;
  enPantalla: boolean;
}

export type Rol = "duena" | "confianza" | "visita";

export interface VaultState {
  /** Dirección del baúl (PDA). */
  direccion: string;
  duena: { nombre: string; direccion: string };
  presetId: PresetId | "personal";
  limiteDiario: number;
  esperaSegundos: number;
  saldo: number;
  /** Lo que ya salió al toque en la ventana actual de 24 h. */
  gastadoHoy: number;
  ventanaInicio: string;
  rescate: NamedAccount;
  confianza?: NamedAccount;
  alertas: AlertChannels;
  retiros: PendingWithdrawal[];
  cambios: ConfigChange[];
  creadoEl: string;
  /** Quién mira: la dueña, su persona de confianza u otra persona. */
  rol: Rol;
}

export type WalletKind = "practica" | "externa" | "simulador";

export interface WalletInfo {
  direccion: string;
  nombre: string;
  tipo: WalletKind;
  icono?: string;
  /** USDC de prueba en la billetera (para guardar). null = no se pudo leer. */
  saldoUsdc: number | null;
  /** SOL de devnet para pagar el costo de las operaciones. null en el simulador. */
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
  /** undefined: no se toca · null: se quita · cuenta: se cambia. */
  confianza?: NamedAccount | null;
}

export interface RulesChangeResult {
  /** Lo que se aplicó al instante (endurecer). */
  inmediato: boolean;
  /** Lo que quedó esperando (aflojar). */
  cambio?: ConfigChange;
  firma?: string;
}
