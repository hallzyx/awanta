// Test harness: LiteSVM (in-process SVM with a controllable clock) + the Anchor IDL.
import * as anchor from "@coral-xyz/anchor";
import { BN, Program } from "@coral-xyz/anchor";
import {
  AccountLayout,
  ASSOCIATED_TOKEN_PROGRAM_ID,
  createAssociatedTokenAccountInstruction,
  createInitializeMintInstruction,
  createMintToInstruction,
  getAssociatedTokenAddressSync,
  MINT_SIZE,
  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
} from "@solana/web3.js";
import { Clock, FailedTransactionMetadata, LiteSVM } from "litesvm";
import * as path from "path";

// eslint-disable-next-line @typescript-eslint/no-var-requires
const idl = require("../target/idl/awanta.json");

export const PROGRAM_ID = new PublicKey(idl.address);
export const SO_PATH = path.join(__dirname, "..", "target", "deploy", "awanta.so");
export const USDC = (n: number) => BigInt(Math.round(n * 1_000_000));
export const DAY = 86_400;

// A Program object is only used to build instructions and decode data; no RPC is touched.
const program = new Program(idl, { connection: new Connection("http://127.0.0.1:1") } as any);

export type Result = { ok: boolean; logs: string[]; err?: string };

export class Env {
  svm = new LiteSVM();
  owner = Keypair.generate();
  guardian = Keypair.generate();
  attacker = Keypair.generate();
  rescue = Keypair.generate();
  mint = Keypair.generate();
  vault!: PublicKey;
  vaultToken!: PublicKey;
  ownerToken!: PublicKey;
  rescueToken!: PublicKey;
  attackerToken!: PublicKey;
  guardianToken!: PublicKey;

  /** Boots the SVM, creates a mint, funds actors and creates a vault. */
  static async create(opts: {
    limit?: bigint;
    wait?: number;
    withGuardian?: boolean;
    deposit?: bigint;
  } = {}): Promise<Env> {
    const e = new Env();
    e.svm.addProgramFromFile(PROGRAM_ID, SO_PATH);
    e.setTime(1_800_000_000);
    for (const k of [e.owner, e.guardian, e.attacker, e.rescue]) {
      e.svm.airdrop(k.publicKey, 10_000_000_000n);
    }
    // Test mint (6 decimals), authority = owner.
    const rent = Number(e.svm.minimumBalanceForRentExemption(BigInt(MINT_SIZE)));
    e.must(
      e.send(
        [
          SystemProgram.createAccount({
            fromPubkey: e.owner.publicKey,
            newAccountPubkey: e.mint.publicKey,
            lamports: rent,
            space: MINT_SIZE,
            programId: TOKEN_PROGRAM_ID,
          }),
          createInitializeMintInstruction(e.mint.publicKey, 6, e.owner.publicKey, null),
        ],
        [e.owner, e.mint]
      )
    );
    e.ownerToken = e.ata(e.mint.publicKey, e.owner.publicKey);
    e.rescueToken = e.ata(e.mint.publicKey, e.rescue.publicKey);
    e.attackerToken = e.ata(e.mint.publicKey, e.attacker.publicKey);
    e.guardianToken = e.ata(e.mint.publicKey, e.guardian.publicKey);
    for (const [k, t] of [
      [e.owner, e.ownerToken],
      [e.rescue, e.rescueToken],
      [e.attacker, e.attackerToken],
      [e.guardian, e.guardianToken],
    ] as [Keypair, PublicKey][]) {
      e.must(
        e.send(
          [createAssociatedTokenAccountInstruction(e.owner.publicKey, t, k.publicKey, e.mint.publicKey)],
          [e.owner]
        )
      );
    }
    e.must(e.mintTo(e.ownerToken, USDC(10_000)));
    e.must(e.mintTo(e.attackerToken, USDC(100)));

    [e.vault] = PublicKey.findProgramAddressSync(
      [Buffer.from("vault"), e.owner.publicKey.toBuffer()],
      PROGRAM_ID
    );
    e.vaultToken = e.ata(e.mint.publicKey, e.vault);
    e.must(
      e.send(
        [
          await program.methods
            .createVault(
              new BN((opts.limit ?? USDC(30)).toString()),
              new BN(opts.wait ?? 3600),
              e.rescue.publicKey,
              opts.withGuardian === false ? null : e.guardian.publicKey
            )
            .accountsPartial({
              owner: e.owner.publicKey,
              mint: e.mint.publicKey,
              vault: e.vault,
              vaultToken: e.vaultToken,
              tokenProgram: TOKEN_PROGRAM_ID,
              associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
              systemProgram: SystemProgram.programId,
            })
            .instruction(),
        ],
        [e.owner]
      )
    );
    if (opts.deposit !== 0n) {
      e.must(await e.deposit(e.owner, e.ownerToken, opts.deposit ?? USDC(1000)));
    }
    return e;
  }

  /** Creates a second mint plus a token account for `owner` on it (wrong-mint scenarios). */
  otherMintAccount(owner: PublicKey): PublicKey {
    const other = Keypair.generate();
    const rent = Number(this.svm.minimumBalanceForRentExemption(BigInt(MINT_SIZE)));
    this.must(
      this.send(
        [
          SystemProgram.createAccount({
            fromPubkey: this.owner.publicKey,
            newAccountPubkey: other.publicKey,
            lamports: rent,
            space: MINT_SIZE,
            programId: TOKEN_PROGRAM_ID,
          }),
          createInitializeMintInstruction(other.publicKey, 6, this.owner.publicKey, null),
        ],
        [this.owner, other]
      )
    );
    const t = this.ata(other.publicKey, owner);
    this.must(
      this.send([createAssociatedTokenAccountInstruction(this.owner.publicKey, t, owner, other.publicKey)], [this.owner])
    );
    this.must(
      this.send([createMintToInstruction(other.publicKey, t, this.owner.publicKey, USDC(500))], [this.owner])
    );
    return t;
  }

  // ----- low level helpers
  ata(mint: PublicKey, owner: PublicKey) {
    return getAssociatedTokenAddressSync(mint, owner, true);
  }
  setTime(unix: number) {
    const c = this.svm.getClock();
    this.svm.setClock(new Clock(c.slot, c.epochStartTimestamp, c.epoch, c.leaderScheduleEpoch, BigInt(unix)));
  }
  now(): number {
    return Number(this.svm.getClock().unixTimestamp);
  }
  warp(seconds: number) {
    this.setTime(this.now() + seconds);
  }
  send(ixs: TransactionInstruction[], signers: Keypair[]): Result {
    this.svm.expireBlockhash();
    const tx = new Transaction();
    tx.recentBlockhash = this.svm.latestBlockhash();
    tx.feePayer = signers[0].publicKey;
    tx.add(...ixs);
    tx.sign(...signers);
    const r = this.svm.sendTransaction(tx);
    if (r instanceof FailedTransactionMetadata) {
      return { ok: false, logs: r.meta().logs(), err: r.toString() };
    }
    return { ok: true, logs: r.logs() };
  }
  must(r: Result) {
    if (!r.ok) throw new Error("tx failed: " + r.err + "\n" + r.logs.join("\n"));
  }
  mintTo(dest: PublicKey, amount: bigint): Result {
    return this.send([createMintToInstruction(this.mint.publicKey, dest, this.owner.publicKey, amount)], [this.owner]);
  }
  balance(tokenAccount: PublicKey): bigint {
    const a = this.svm.getAccount(tokenAccount);
    if (!a) return 0n;
    return AccountLayout.decode(Buffer.from(a.data)).amount;
  }
  getVault(): any {
    return program.coder.accounts.decode("vault", Buffer.from(this.svm.getAccount(this.vault)!.data));
  }
  getWithdrawal(pda: PublicKey): any {
    return program.coder.accounts.decode("pendingWithdrawal", Buffer.from(this.svm.getAccount(pda)!.data));
  }
  getConfigChange(pda: PublicKey): any {
    return program.coder.accounts.decode("pendingConfigChange", Buffer.from(this.svm.getAccount(pda)!.data));
  }
  wdPda(id: number) {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("wd"), this.vault.toBuffer(), new BN(id).toArrayLike(Buffer, "le", 8)],
      PROGRAM_ID
    )[0];
  }
  cfgPda(id: number) {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("cfg"), this.vault.toBuffer(), new BN(id).toArrayLike(Buffer, "le", 8)],
      PROGRAM_ID
    )[0];
  }
  /** Decodes Anchor events from a transaction log. */
  events(logs: string[]): { name: string; data: any }[] {
    const parser = new anchor.EventParser(PROGRAM_ID, program.coder);
    return Array.from(parser.parseLogs(logs));
  }

  // ----- instruction wrappers (each returns a Result; `signer` is whoever signs)
  async deposit(signer: Keypair, from: PublicKey, amount: bigint, vault = this.vault, vaultToken = this.vaultToken) {
    const ix = await program.methods
      .deposit(new BN(amount.toString()))
      .accountsPartial({
        depositor: signer.publicKey,
        vault,
        vaultToken,
        depositorToken: from,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .instruction();
    return this.send([ix], [signer]);
  }
  async withdrawSmall(signer: Keypair, to: PublicKey, amount: bigint) {
    const ix = await program.methods
      .withdrawSmall(new BN(amount.toString()))
      .accountsPartial({
        owner: signer.publicKey,
        vault: this.vault,
        vaultToken: this.vaultToken,
        ownerToken: to,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .instruction();
    return this.send([ix], [signer]);
  }
  async requestWithdrawal(signer: Keypair, destination: PublicKey, amount: bigint, id?: number) {
    id = id ?? Number(this.getVault().withdrawalCount.toString());
    const ix = await program.methods
      .requestWithdrawal(new BN(amount.toString()))
      .accountsPartial({
        owner: signer.publicKey,
        vault: this.vault,
        withdrawal: this.wdPda(id),
        destination,
        systemProgram: SystemProgram.programId,
      })
      .instruction();
    return this.send([ix], [signer]);
  }
  async executeWithdrawal(signer: Keypair, id: number, destination: PublicKey) {
    const ix = await program.methods
      .executeWithdrawal()
      .accountsPartial({
        executor: signer.publicKey,
        vault: this.vault,
        withdrawal: this.wdPda(id),
        vaultToken: this.vaultToken,
        destination,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .instruction();
    return this.send([ix], [signer]);
  }
  async cancelWithdrawal(signer: Keypair, id: number) {
    const ix = await program.methods
      .cancelWithdrawal()
      .accountsPartial({ authority: signer.publicKey, vault: this.vault, withdrawal: this.wdPda(id) })
      .instruction();
    return this.send([ix], [signer]);
  }
  async secureAll(signer: Keypair, rescueToken: PublicKey = this.rescueToken) {
    const ix = await program.methods
      .secureAll()
      .accountsPartial({
        authority: signer.publicKey,
        vault: this.vault,
        vaultToken: this.vaultToken,
        rescueToken,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .instruction();
    return this.send([ix], [signer]);
  }
  async requestConfigChange(
    signer: Keypair,
    p: { dailyLimit?: bigint; waitSeconds?: number; rescue?: PublicKey; changeGuardian?: boolean; guardian?: PublicKey | null },
    id?: number
  ) {
    id = id ?? Number(this.getVault().configChangeCount.toString());
    const ix = await program.methods
      .requestConfigChange({
        dailyLimit: p.dailyLimit === undefined ? null : new BN(p.dailyLimit.toString()),
        waitSeconds: p.waitSeconds === undefined ? null : new BN(p.waitSeconds),
        rescue: p.rescue ?? null,
        changeGuardian: p.changeGuardian ?? false,
        guardian: p.guardian ?? null,
      })
      .accountsPartial({
        owner: signer.publicKey,
        vault: this.vault,
        configChange: this.cfgPda(id),
        systemProgram: SystemProgram.programId,
      })
      .instruction();
    return this.send([ix], [signer]);
  }
  async applyConfigChange(signer: Keypair, id: number) {
    const ix = await program.methods
      .applyConfigChange()
      .accountsPartial({ executor: signer.publicKey, vault: this.vault, configChange: this.cfgPda(id) })
      .instruction();
    return this.send([ix], [signer]);
  }
  async cancelConfigChange(signer: Keypair, id: number) {
    const ix = await program.methods
      .cancelConfigChange()
      .accountsPartial({ authority: signer.publicKey, vault: this.vault, configChange: this.cfgPda(id) })
      .instruction();
    return this.send([ix], [signer]);
  }
  async tighten(signer: Keypair, limit?: bigint, wait?: number) {
    const ix = await program.methods
      .tightenConfig(
        limit === undefined ? null : new BN(limit.toString()),
        wait === undefined ? null : new BN(wait)
      )
      .accountsPartial({ owner: signer.publicKey, vault: this.vault })
      .instruction();
    return this.send([ix], [signer]);
  }
}

/** Asserts a failed result carries the given Anchor error name (or any custom text). */
export function expectFail(r: Result, code: string) {
  if (r.ok) throw new Error(`expected failure with ${code}, but the tx succeeded`);
  const text = r.logs.join("\n") + "\n" + (r.err ?? "");
  if (!text.includes(`Error Code: ${code}`) && !text.includes(code)) {
    throw new Error(`expected error ${code}, got:\n${text}`);
  }
}
