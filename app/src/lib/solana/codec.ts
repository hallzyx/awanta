// Codificador Borsh mínimo, guiado por el IDL del programa (target/idl/awanta.json).
// Evita traer @coral-xyz/anchor al navegador: solo usamos tipos simples (u8/u32/u64/i64/bool/
// pubkey/option/struct/enum sin datos), y los discriminadores salen del propio IDL.

import { PublicKey } from "@solana/web3.js";
import idlJson from "./awanta-idl.json";

type IdlType = string | { option: IdlType } | { defined: { name: string } };
interface IdlField {
  name: string;
  type: IdlType;
}
interface IdlTypeDef {
  name: string;
  type: { kind: "struct"; fields: IdlField[] } | { kind: "enum"; variants: { name: string }[] };
}
interface IdlIx {
  name: string;
  discriminator: number[];
  args: IdlField[];
}
interface Idl {
  address: string;
  instructions: IdlIx[];
  accounts: { name: string; discriminator: number[] }[];
  events: { name: string; discriminator: number[] }[];
  types: IdlTypeDef[];
}

export const IDL = idlJson as unknown as Idl;

const types = new Map(IDL.types.map((t) => [t.name, t]));

export type Decoded = Record<string, unknown>;

class Writer {
  private chunks: number[] = [];
  u8(v: number) {
    this.chunks.push(v & 0xff);
  }
  bytes(b: ArrayLike<number>) {
    for (let i = 0; i < b.length; i++) this.chunks.push(b[i]);
  }
  u32(v: number) {
    const b = new Uint8Array(4);
    new DataView(b.buffer).setUint32(0, v, true);
    this.bytes(b);
  }
  u64(v: bigint) {
    const b = new Uint8Array(8);
    new DataView(b.buffer).setBigUint64(0, BigInt.asUintN(64, v), true);
    this.bytes(b);
  }
  i64(v: bigint) {
    const b = new Uint8Array(8);
    new DataView(b.buffer).setBigInt64(0, BigInt.asIntN(64, v), true);
    this.bytes(b);
  }
  out() {
    return Uint8Array.from(this.chunks);
  }
}

class Reader {
  private o = 0;
  private view: DataView;
  constructor(private b: Uint8Array) {
    this.view = new DataView(b.buffer, b.byteOffset, b.byteLength);
  }
  u8() {
    return this.b[this.o++];
  }
  u32() {
    const v = this.view.getUint32(this.o, true);
    this.o += 4;
    return v;
  }
  u64() {
    const v = this.view.getBigUint64(this.o, true);
    this.o += 8;
    return v;
  }
  i64() {
    const v = this.view.getBigInt64(this.o, true);
    this.o += 8;
    return v;
  }
  pubkey() {
    const v = new PublicKey(this.b.subarray(this.o, this.o + 32)).toBase58();
    this.o += 32;
    return v;
  }
}

function encodeValue(w: Writer, type: IdlType, value: unknown): void {
  if (typeof type === "string") {
    switch (type) {
      case "u8":
        return w.u8(Number(value));
      case "u32":
        return w.u32(Number(value));
      case "u64":
        return w.u64(BigInt(value as bigint | number));
      case "i64":
        return w.i64(BigInt(value as bigint | number));
      case "bool":
        return w.u8(value ? 1 : 0);
      case "pubkey":
        return w.bytes(new PublicKey(value as string | PublicKey).toBytes());
      default:
        throw new Error(`Tipo IDL no soportado: ${type}`);
    }
  }
  if ("option" in type) {
    if (value === null || value === undefined) return w.u8(0);
    w.u8(1);
    return encodeValue(w, type.option, value);
  }
  const def = types.get(type.defined.name);
  if (!def) throw new Error(`Tipo IDL desconocido: ${type.defined.name}`);
  if (def.type.kind === "enum") {
    const idx = def.type.variants.findIndex((v) => v.name === value);
    return w.u8(Math.max(0, idx));
  }
  const obj = value as Decoded;
  for (const f of def.type.fields) encodeValue(w, f.type, obj[f.name]);
}

function decodeValue(r: Reader, type: IdlType): unknown {
  if (typeof type === "string") {
    switch (type) {
      case "u8":
        return r.u8();
      case "u32":
        return r.u32();
      case "u64":
        return r.u64();
      case "i64":
        return r.i64();
      case "bool":
        return r.u8() === 1;
      case "pubkey":
        return r.pubkey();
      default:
        throw new Error(`Tipo IDL no soportado: ${type}`);
    }
  }
  if ("option" in type) return r.u8() === 1 ? decodeValue(r, type.option) : null;
  const def = types.get(type.defined.name);
  if (!def) throw new Error(`Tipo IDL desconocido: ${type.defined.name}`);
  if (def.type.kind === "enum") return def.type.variants[r.u8()]?.name ?? "Unknown";
  const out: Decoded = {};
  for (const f of def.type.fields) out[f.name] = decodeValue(r, f.type);
  return out;
}

const sameDisc = (data: Uint8Array, disc: number[]) => disc.every((b, i) => data[i] === b);

/** Datos de una instrucción: discriminador + argumentos en orden del IDL. */
export function encodeInstruction(name: string, args: Decoded = {}): Uint8Array {
  const ix = IDL.instructions.find((i) => i.name === name);
  if (!ix) throw new Error(`Instrucción desconocida: ${name}`);
  const w = new Writer();
  w.bytes(ix.discriminator);
  for (const a of ix.args) encodeValue(w, a.type, args[a.name]);
  return w.out();
}

/** Decodifica una cuenta del programa si su discriminador coincide. */
export function decodeAccount<T = Decoded>(name: string, data: Uint8Array): T | null {
  const acc = IDL.accounts.find((a) => a.name === name);
  if (!acc || data.length < 8 || !sameDisc(data, acc.discriminator)) return null;
  return decodeValue(new Reader(data.subarray(8)), { defined: { name } }) as T;
}

/** Decodifica un evento de `Program data: <base64>` (emit!). */
export function decodeEvent(data: Uint8Array): { name: string; data: Decoded } | null {
  for (const ev of IDL.events) {
    if (data.length >= 8 && sameDisc(data, ev.discriminator)) {
      try {
        return { name: ev.name, data: decodeValue(new Reader(data.subarray(8)), { defined: { name: ev.name } }) as Decoded };
      } catch {
        return null;
      }
    }
  }
  return null;
}

/** Eventos del programa a partir de los logs de una transacción. */
export function eventsFromLogs(logs: string[] | null | undefined, programId: string): { name: string; data: Decoded }[] {
  if (!logs) return [];
  const out: { name: string; data: Decoded }[] = [];
  // Solo cuentan los `Program data:` emitidos dentro de una invocación de nuestro programa.
  const stack: string[] = [];
  for (const line of logs) {
    const invoke = /^Program (\w+) invoke \[\d+\]$/.exec(line);
    if (invoke) {
      stack.push(invoke[1]);
      continue;
    }
    if (/^Program (\w+) (success|failed)/.test(line)) {
      stack.pop();
      continue;
    }
    if (line.startsWith("Program data: ") && stack[stack.length - 1] === programId) {
      const bin = Uint8Array.from(atob(line.slice(14)), (c) => c.charCodeAt(0));
      const ev = decodeEvent(bin);
      if (ev) out.push(ev);
    }
  }
  return out;
}

/** Mapa de códigos de error del programa (6000 + índice), tomado del IDL. */
export const PROGRAM_ERRORS: Record<number, string> = Object.fromEntries(
  ((idlJson as unknown as { errors?: { code: number; name: string }[] }).errors ?? []).map((e) => [e.code, e.name]),
);
