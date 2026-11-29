// Local address book. Names a person gives accounts ("My Binance", "Rosa") and their profile
// (what we call them, which alerts they turned on). The chain stores pubkeys only. Names stay
// in this browser and are never sent anywhere.

import type { AlertChannels } from "./types";

const BOOK = "awanta:libreta:v1";
const PROFILE = "awanta:perfil:v1";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode: names live in this tab only */
  }
}

interface Entry {
  nombre: string;
  registradaEl?: string;
}

export function nameOf(address: string): Entry | null {
  return read<Record<string, Entry>>(BOOK, {})[address] ?? null;
}

export function saveName(address: string, nombre: string, registradaEl?: string) {
  const book = read<Record<string, Entry>>(BOOK, {});
  book[address] = { nombre: nombre.trim() || book[address]?.nombre || "Cuenta", registradaEl: registradaEl ?? book[address]?.registradaEl };
  write(BOOK, book);
}

export function allNames(): Record<string, Entry> {
  return read<Record<string, Entry>>(BOOK, {});
}

export interface Profile {
  nombre: string;
  alertas: AlertChannels;
}

export function profileOf(owner: string): Profile | null {
  return read<Record<string, Profile>>(PROFILE, {})[owner] ?? null;
}

export function saveProfile(owner: string, p: Partial<Profile>) {
  const all = read<Record<string, Profile>>(PROFILE, {});
  const prev = all[owner] ?? { nombre: "", alertas: { telegram: false, enPantalla: true } };
  all[owner] = { ...prev, ...p, alertas: { ...prev.alertas, ...(p.alertas ?? {}) } };
  write(PROFILE, all);
}
