// Grifo OPCIONAL de prueba (solo devnet). Acuña USDC de prueba y, si hace falta, manda un poco de
// SOL de devnet a billeteras de práctica. Solo se activa si existe FAUCET_PRIVATE_KEY (clave devnet
// de la autoridad del mint). Sin esa variable responde 404 y la app explica cómo conseguir fondos.
// Nunca registra ni devuelve la clave. Límites en memoria por IP y por cuenta.

import { Buffer } from "buffer";
import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
} from "@solana/web3.js";
import bs58 from "bs58";
import { assertDevnet, devnetRpcUrl, USDC_DECIMALS, USDC_MINT_STR } from "@/lib/solana/config";
import { ata, createAtaIdempotentIx, TOKEN_PROGRAM_ID } from "@/lib/solana/token";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const USDC_PER_DRIP = 100;
const SOL_PER_DRIP = 0.05;
const WINDOW_MS = 10 * 60_000;
const MAX_PER_DAY = 5;

const byKey = new Map<string, number[]>();

function allow(key: string): boolean {
  const now = Date.now();
  const hits = (byKey.get(key) ?? []).filter((t) => now - t < 86_400_000);
  if (hits.some((t) => now - t < WINDOW_MS) || hits.length >= MAX_PER_DAY) {
    byKey.set(key, hits);
    return false;
  }
  hits.push(now);
  byKey.set(key, hits);
  return true;
}

let authority: Keypair | null | undefined;
function getAuthority(): Keypair | null {
  if (authority !== undefined) return authority;
  const raw = process.env.FAUCET_PRIVATE_KEY?.trim();
  if (!raw) return (authority = null);
  try {
    authority = Keypair.fromSecretKey(bs58.decode(raw));
  } catch {
    authority = null;
  }
  return authority;
}

let checked: Promise<void> | null = null;

export async function POST(req: Request) {
  const auth = getAuthority();
  if (!auth) return Response.json({ error: "faucet_off" }, { status: 404 });

  const body = (await req.json().catch(() => null)) as { address?: string; sol?: boolean; usdc?: boolean } | null;
  let to: PublicKey;
  try {
    to = new PublicKey(String(body?.address ?? ""));
    if (!PublicKey.isOnCurve(to.toBytes())) throw new Error("off-curve");
  } catch {
    return Response.json({ error: "invalid_address" }, { status: 400 });
  }
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
  const kind = body?.usdc ? "usdc" : "sol";
  if (!allow(`ip:${ip}:${kind}`) || !allow(`addr:${to.toBase58()}:${kind}`)) {
    return Response.json({ error: "faucet_limit" }, { status: 429 });
  }

  const conn = new Connection(devnetRpcUrl(process.env.SOLANA_RPC_URL || process.env.NEXT_PUBLIC_RPC_URL), "confirmed");
  try {
    checked ??= assertDevnet(() => conn.getGenesisHash());
    await checked;
  } catch {
    checked = null;
    return Response.json({ error: "wrong_network" }, { status: 503 });
  }

  const mint = new PublicKey(USDC_MINT_STR);
  const tx = new Transaction();
  const result: { sol: string; usdc: string; signature?: string } = { sol: "omitido", usdc: "omitido" };
  if (body?.sol) {
    const bal = await conn.getBalance(to).catch(() => 0);
    if (bal < 0.02 * 1e9) {
      tx.add(SystemProgram.transfer({ fromPubkey: auth.publicKey, toPubkey: to, lamports: SOL_PER_DRIP * 1e9 }));
      result.sol = "ok";
    } else result.sol = "ya_tenia";
  }
  if (body?.usdc) {
    const amount = BigInt(USDC_PER_DRIP) * BigInt(10 ** USDC_DECIMALS);
    const data = Buffer.alloc(9);
    data.writeUInt8(7, 0); // MintTo
    data.writeBigUInt64LE(amount, 1);
    tx.add(createAtaIdempotentIx(auth.publicKey, to, mint));
    tx.add(
      new TransactionInstruction({
        programId: TOKEN_PROGRAM_ID,
        keys: [
          { pubkey: mint, isSigner: false, isWritable: true },
          { pubkey: ata(to, mint), isSigner: false, isWritable: true },
          { pubkey: auth.publicKey, isSigner: true, isWritable: false },
        ],
        data,
      }),
    );
    result.usdc = "ok";
  }
  if (tx.instructions.length === 0) return Response.json(result);
  try {
    const { blockhash, lastValidBlockHeight } = await conn.getLatestBlockhash("confirmed");
    tx.recentBlockhash = blockhash;
    tx.feePayer = auth.publicKey;
    tx.sign(auth);
    const sig = await conn.sendRawTransaction(tx.serialize());
    await conn.confirmTransaction({ signature: sig, blockhash, lastValidBlockHeight }, "confirmed");
    result.signature = sig;
    return Response.json(result);
  } catch {
    return Response.json({ error: "send_failed" }, { status: 502 });
  }
}
