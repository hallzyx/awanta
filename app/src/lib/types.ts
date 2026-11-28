// Tipos de dominio de Awanta (lado web).
// Reflejan las cuentas del programa (PRD §12.1) en lenguaje de la UI.
// Los montos están en USDC "humanos" (2 decimales); on-chain son enteros con 6 decimales.

export type PresetId = "tranquilo" | "equilibrado" | "estricto";

export interface Preset {
  id: PresetId;
  nombre: string;
  /** Lo que puede salir al instante por día (USDC). */
  limiteDiario: number;
  /** Espera de seguridad para retiros grandes en la regla real (horas). */
  esperaHoras: number;
  /** Pista visual del ícono de reloj de arena (1, 2 o 3 granos). */
  granos: 1 | 2 | 3;
  recomendado?: boolean;
}

/** Un destino siempre tiene nombre humano. Nunca mostramos la dirección completa en primer nivel. */
export interface NamedAccount {
  nombre: string;
  direccion: string;
  /** ISO: cuándo se registró (para "la elegiste el 27 nov"). */
  registradaEl: string;
}

export type WithdrawalStatus = "esperando" | "frenado" | "enviado";

export interface PendingWithdrawal {
  id: string;
  monto: number;
  destino: NamedAccount;
  pedidoEl: string;
  /** executable_at de la cadena. La fuente de verdad para la cuenta regresiva. */
  saleEl: string;
  estado: WithdrawalStatus;
  /** Quién lo pidió (en el mock: "tú" o "otra persona" para la simulación del ladrón). */
  pedidoPor: "duena" | "desconocido";
  frenadoPor?: string;
  cerradoEl?: string;
  reciboId?: string;
}

export type ReceiptKind = "frenado" | "enviado" | "guardado" | "a_salvo" | "regla";

export interface ReceiptRow {
  label: string;
  value: string;
}

export interface Receipt {
  /** Código de recibo (en real: firma del movimiento). */
  id: string;
  tipo: ReceiptKind;
  monto: number;
  destino?: Pick<NamedAccount, "nombre" | "direccion">;
  creadoEl: string;
  pedidoEl?: string;
  quien?: string;
  /** Firma real del movimiento. En el mock queda vacía: no hay prueba pública que enseñar. */
  firma?: string;
  simulado: boolean;
}

export interface AlertChannels {
  telegram: boolean;
  enPantalla: boolean;
}

export interface VaultState {
  duena: { nombre: string; direccion: string };
  presetId: PresetId;
  saldo: number;
  /** Lo que ya salió al instante en la ventana actual de 24 h. */
  gastadoHoy: number;
  ventanaInicio: string;
  rescate: NamedAccount;
  confianza?: NamedAccount;
  alertas: AlertChannels;
  retiros: PendingWithdrawal[];
  recibos: Receipt[];
  creadoEl: string;
}

export interface WalletInfo {
  direccion: string;
  /** Saldo de USDC en la app de pagos (para el depósito). */
  saldoUsdc: number;
}

export interface CreateVaultInput {
  nombreDuena: string;
  presetId: PresetId;
  rescate: Omit<NamedAccount, "registradaEl">;
  confianza?: Omit<NamedAccount, "registradaEl">;
  alertas: AlertChannels;
}
