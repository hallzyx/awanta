/**
 * Creates the "test USDC" mint (6 decimals) on devnet and distributes balance.
 * Practice mode only: this is NOT real USDC.
 *
 * Usage (never point KEYPAIR at a wallet that holds real funds):
 *   KEYPAIR=~/.config/solana/devnet-authority.json \
 *   npx ts-node scripts/create-test-mint.ts <recipient1> [<recipient2> ...] [--amount 1000]
 *
 * Env:
 *   RPC_URL       default https://api.devnet.solana.com (must contain "devnet" unless ALLOW_NON_DEVNET=1)
 *   KEYPAIR       path to the mint authority / payer keypair (JSON byte array). Required.
 *   MINT_KEYPAIR  optional path to a keypair JSON for a vanity/fixed mint address
 *   MINT          optional existing mint address: skips creation, only mints to recipients
 *
 * The mint authority is the KEYPAIR wallet, so it can keep topping up testers later.
 */
import {
  Connection,
  Keypair,
  PublicKey,
  sendAndConfirmTransaction,
  SystemProgram,
  Transaction,
} from "@solana/web3.js";
import {
  createAssociatedTokenAccountIdempotentInstruction,
  createInitializeMintInstruction,
  createMintToInstruction,
  getAssociatedTokenAddressSync,
  getMinimumBalanceForRentExemptMint,
  MINT_SIZE,
  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import * as fs from "fs";
import * as os from "os";

const DECIMALS = 6;

function loadKeypair(p: string): Keypair {
  const file = p.replace(/^~/, os.homedir());
  return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync(file, "utf8"))));
}

async function main() {
  const rpc = process.env.RPC_URL ?? "https://api.devnet.solana.com";
  if (!rpc.includes("devnet") && process.env.ALLOW_NON_DEVNET !== "1") {
    throw new Error(`Refusing to run against ${rpc}: this script is for devnet (Practice mode) only.`);
  }
  if (!process.env.KEYPAIR) throw new Error("Set KEYPAIR to the authority keypair path.");

  const args = process.argv.slice(2);
  const amountIdx = args.indexOf("--amount");
  const amountUi = amountIdx >= 0 ? Number(args.splice(amountIdx, 2)[1]) : 1000;
  if (!Number.isFinite(amountUi) || amountUi <= 0) throw new Error("--amount must be a positive number");
  const recipients = args.map((a) => new PublicKey(a));

  const connection = new Connection(rpc, "confirmed");
  const authority = loadKeypair(process.env.KEYPAIR);

  let mint: PublicKey;
  if (process.env.MINT) {
    mint = new PublicKey(process.env.MINT);
    console.log("Using existing mint:", mint.toBase58());
  } else {
    const mintKp = process.env.MINT_KEYPAIR ? loadKeypair(process.env.MINT_KEYPAIR) : Keypair.generate();
    mint = mintKp.publicKey;
    const lamports = await getMinimumBalanceForRentExemptMint(connection);
    const tx = new Transaction().add(
      SystemProgram.createAccount({
        fromPubkey: authority.publicKey,
        newAccountPubkey: mint,
        space: MINT_SIZE,
        lamports,
        programId: TOKEN_PROGRAM_ID,
      }),
      createInitializeMintInstruction(mint, DECIMALS, authority.publicKey, null)
    );
    await sendAndConfirmTransaction(connection, tx, [authority, mintKp]);
    console.log("Created test mint:", mint.toBase58());
  }

  const raw = BigInt(Math.round(amountUi * 10 ** DECIMALS));
  for (const r of [authority.publicKey, ...recipients]) {
    const ata = getAssociatedTokenAddressSync(mint, r, true);
    const tx = new Transaction().add(
      createAssociatedTokenAccountIdempotentInstruction(authority.publicKey, ata, r, mint),
      createMintToInstruction(mint, ata, authority.publicKey, raw)
    );
    const sig = await sendAndConfirmTransaction(connection, tx, [authority]);
    console.log(`Minted ${amountUi} test USDC to ${r.toBase58()} (ata ${ata.toBase58()}) tx ${sig}`);
  }
  console.log("\nSet this in the app/bot config:  USDC_MINT=" + mint.toBase58());
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
