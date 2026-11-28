// Datos de ejemplo para el Modo práctica simulado (docs/design/04-screens.md: "Datos de ejemplo").
// Nada de esto es dinero real ni cuentas reales: son direcciones con formato válido inventadas.

import type { Preset, PresetId, VaultState, WalletInfo } from "./types";

/** En Modo práctica toda espera dura 60 s para poder verla funcionar (PRD §12.6). */
export const PRACTICE_WAIT_SECONDS = 60;
/** Ventana del límite diario. */
export const DAY_SECONDS = 24 * 60 * 60;

export const PRESETS: Record<PresetId, Preset> = {
  tranquilo: { id: "tranquilo", nombre: "Tranquilo", limiteDiario: 100, esperaHoras: 12, granos: 1 },
  equilibrado: {
    id: "equilibrado",
    nombre: "Equilibrado",
    limiteDiario: 30,
    esperaHoras: 24,
    granos: 2,
    recomendado: true,
  },
  estricto: { id: "estricto", nombre: "Estricto", limiteDiario: 10, esperaHoras: 72, granos: 3 },
};

export const PRESET_ORDER: PresetId[] = ["tranquilo", "equilibrado", "estricto"];

export const MOCK_ADDRESSES = {
  /** App de pagos conectada de Camila (…3fA9). */
  duena: "5tGkRw8YpZ2nVbq1Lc6mHx4JdUe9sTaNfQ7oPiWy3fA9",
  /** Cuenta de rescate "Mi Binance" (…7Kq2). */
  rescate: "9xQeWvG8Rk2mCbYt4HsDnL6pVaZu3JfEoXw1PiT57Kq2",
  /** Persona de confianza "Rosa" (…9Lm1). */
  confianza: "3hNbTq6WkY8sEzR2pVuX5cJaGmD4fLoK1iPwBeH9Lm1",
  /** Destino de la simulación "alguien entró a tu cuenta". */
  desconocido: "8wPzKd3HqLm5Ry7TbVx2NcEa6JgUs9fXoZi4MhQkX4tR",
  /** Dirección de tu baúl (para "Recibir"). */
  baul: "Aw7nTaB4u1RgsE5cYkP9mVq2LhXdN6fZo3WiJr8Ue2Bd",
} as const;

export const MOCK_WALLET: WalletInfo = {
  direccion: MOCK_ADDRESSES.duena,
  saldoUsdc: 2680,
};

const iso = (d: Date) => d.toISOString();

/**
 * Baúl precargado de "Probar sin dinero": Camila, preset Equilibrado, 2,480 USDC,
 * rescate "Mi Binance" registrada ayer, Rosa como persona de confianza y
 * un retiro grande de 1,500 USDC en espera que sale en 60 s.
 */
export function seedDemoVault(now = new Date()): VaultState {
  const ayer = new Date(now.getTime() - DAY_SECONDS * 1000);
  const pedido = new Date(now.getTime() - 4_000);
  const sale = new Date(pedido.getTime() + PRACTICE_WAIT_SECONDS * 1000);
  return {
    duena: { nombre: "Camila", direccion: MOCK_ADDRESSES.duena },
    presetId: "equilibrado",
    saldo: 2480,
    gastadoHoy: 0,
    ventanaInicio: iso(now),
    rescate: { nombre: "Mi Binance", direccion: MOCK_ADDRESSES.rescate, registradaEl: iso(ayer) },
    confianza: { nombre: "Rosa", direccion: MOCK_ADDRESSES.confianza, registradaEl: iso(ayer) },
    alertas: { telegram: true, enPantalla: true },
    retiros: [
      {
        id: "wd-1",
        monto: 1500,
        destino: { nombre: "Mi Binance", direccion: MOCK_ADDRESSES.rescate, registradaEl: iso(ayer) },
        pedidoEl: iso(pedido),
        saleEl: iso(sale),
        estado: "esperando",
        pedidoPor: "duena",
      },
    ],
    recibos: [
      {
        id: "AWT-GUARDADO-DEMO",
        tipo: "guardado",
        monto: 2480,
        creadoEl: iso(ayer),
        quien: "Tú (Camila)",
        simulado: true,
      },
    ],
    creadoEl: iso(ayer),
  };
}
