import { expect } from "chai";
import { Keypair } from "@solana/web3.js";
import { DAY, Env, USDC, expectFail } from "./helpers";

// Invariant numbers refer to PRD section 12.3.
describe("awanta H1: vault core", () => {
  it("creates a vault with the given rules and emits no surprises", async () => {
    const e = await Env.create();
    const v = e.getVault();
    expect(v.owner.toBase58()).to.eq(e.owner.publicKey.toBase58());
    expect(v.rescue.toBase58()).to.eq(e.rescue.publicKey.toBase58());
    expect(v.dailyLimit.toString()).to.eq(USDC(30).toString());
    expect(v.waitSeconds.toString()).to.eq("3600");
    expect(e.balance(e.vaultToken)).to.eq(USDC(1000));
  });

  it("rejects wait values outside the allowed range at creation", async () => {
    // Env.create asserts success, so call it expecting the failure.
    let failed = false;
    try {
      await Env.create({ wait: 5 });
    } catch (err: any) {
      failed = true;
      expect(String(err.message)).to.contain("InvalidWait");
    }
    expect(failed).to.eq(true);
  });

  it("small withdrawal goes instantly to the owner within the daily limit", async () => {
    const e = await Env.create();
    const before = e.balance(e.ownerToken);
    e.must(await e.withdrawSmall(e.owner, e.ownerToken, USDC(15)));
    expect(e.balance(e.ownerToken) - before).to.eq(USDC(15));
    e.must(await e.withdrawSmall(e.owner, e.ownerToken, USDC(15)));
    expectFail(await e.withdrawSmall(e.owner, e.ownerToken, 1n), "ExceedsDailyLimit");
  });

  it("small withdrawal above the limit does not leave instantly", async () => {
    const e = await Env.create();
    const before = e.balance(e.vaultToken);
    expectFail(await e.withdrawSmall(e.owner, e.ownerToken, USDC(31)), "ExceedsDailyLimit");
    expect(e.balance(e.vaultToken)).to.eq(before);
  });

  it("small withdrawal cannot target an account that is not the owner's (inv 1)", async () => {
    const e = await Env.create();
    expectFail(await e.withdrawSmall(e.owner, e.attackerToken, USDC(1)), "InvalidTokenOwner");
  });

  it("zero amounts are rejected", async () => {
    const e = await Env.create();
    expectFail(await e.withdrawSmall(e.owner, e.ownerToken, 0n), "ZeroAmount");
    expectFail(await e.deposit(e.owner, e.ownerToken, 0n), "ZeroAmount");
    expectFail(await e.requestWithdrawal(e.owner, e.ownerToken, 0n), "ZeroAmount");
  });

  it("daily window resets after 24 h", async () => {
    const e = await Env.create();
    e.must(await e.withdrawSmall(e.owner, e.ownerToken, USDC(30)));
    expectFail(await e.withdrawSmall(e.owner, e.ownerToken, USDC(1)), "ExceedsDailyLimit");
    e.warp(DAY - 1);
    expectFail(await e.withdrawSmall(e.owner, e.ownerToken, USDC(1)), "ExceedsDailyLimit");
    e.warp(1);
    e.must(await e.withdrawSmall(e.owner, e.ownerToken, USDC(30)));
    expect(e.getVault().spentInWindow.toString()).to.eq(USDC(30).toString());
  });

  it("anyone can deposit; wrong mint or foreign token account is rejected (inv 7)", async () => {
    const e = await Env.create();
    const fake = e.otherMintAccount(e.attacker.publicKey);
    expectFail(await e.deposit(e.attacker, fake, USDC(1)), "InvalidMint");
    e.must(await e.deposit(e.attacker, e.attackerToken, USDC(10)));
    expect(e.balance(e.vaultToken)).to.eq(USDC(1010));
    // Using someone else's token account as the source must fail (signer is not its authority).
    expectFail(await e.deposit(e.attacker, e.ownerToken, USDC(1)), "InvalidTokenOwner");
  });

  it("large withdrawal waits, cannot execute early, then anyone executes it to the fixed destination", async () => {
    const e = await Env.create();
    const before = e.balance(e.vaultToken);
    e.must(await e.requestWithdrawal(e.owner, e.rescueToken, USDC(500)));
    expect(e.balance(e.vaultToken)).to.eq(before); // nothing moved
    const w = e.getWithdrawal(e.wdPda(0));
    expect(w.executableAt.toNumber() - w.requestedAt.toNumber()).to.eq(3600);

    expectFail(await e.executeWithdrawal(e.attacker, 0, e.rescueToken), "WaitNotElapsed");
    e.warp(3599);
    expectFail(await e.executeWithdrawal(e.attacker, 0, e.rescueToken), "WaitNotElapsed");
    e.warp(1);
    // A different destination than the one fixed in the request is refused (inv 1b).
    expectFail(await e.executeWithdrawal(e.attacker, 0, e.attackerToken), "DestinationMismatch");
    const r = await e.executeWithdrawal(e.attacker, 0, e.rescueToken);
    e.must(r);
    expect(e.balance(e.rescueToken)).to.eq(USDC(500));
    expect(e.events(r.logs).map((x) => x.name.toLowerCase())).to.include("withdrawalexecuted");
    // Executed requests never run again (inv 6).
    expectFail(await e.executeWithdrawal(e.attacker, 0, e.rescueToken), "NotPending");
  });

  it("emits WithdrawalRequested with the exact release time", async () => {
    const e = await Env.create();
    const r = await e.requestWithdrawal(e.owner, e.rescueToken, USDC(200));
    e.must(r);
    const ev = e.events(r.logs).find((x) => x.name.toLowerCase() === "withdrawalrequested")!;
    expect(ev.data.amount.toString()).to.eq(USDC(200).toString());
    expect(ev.data.executableAt.toNumber()).to.eq(e.now() + 3600);
  });

  it("a cancelled request is never executed (inv 6)", async () => {
    const e = await Env.create();
    e.must(await e.requestWithdrawal(e.owner, e.rescueToken, USDC(500)));
    const r = await e.cancelWithdrawal(e.owner, 0);
    e.must(r);
    expect(e.events(r.logs).map((x) => x.name.toLowerCase())).to.include("withdrawalcancelled");
    e.warp(10_000);
    expectFail(await e.executeWithdrawal(e.attacker, 0, e.rescueToken), "NotPending");
    expectFail(await e.cancelWithdrawal(e.owner, 0), "NotPending");
    expect(e.balance(e.rescueToken)).to.eq(0n);
  });

  it("only the owner can create withdrawal requests; strangers cannot cancel (inv 4)", async () => {
    const e = await Env.create();
    expectFail(await e.requestWithdrawal(e.attacker, e.attackerToken, USDC(5)), "NotOwner");
    e.must(await e.requestWithdrawal(e.owner, e.rescueToken, USDC(500)));
    expectFail(await e.cancelWithdrawal(e.attacker, 0), "NotOwnerOrGuardian");
  });

  it("request destination can never be the vault's own token account", async () => {
    const e = await Env.create();
    expectFail(await e.requestWithdrawal(e.owner, e.vaultToken, USDC(5)), "InvalidDestination");
  });

  it("withdrawal ids increase and requests do not collide", async () => {
    const e = await Env.create();
    e.must(await e.requestWithdrawal(e.owner, e.rescueToken, USDC(1)));
    e.must(await e.requestWithdrawal(e.owner, e.rescueToken, USDC(2)));
    expect(e.getWithdrawal(e.wdPda(1)).amount.toString()).to.eq(USDC(2).toString());
    expect(e.getVault().withdrawalCount.toString()).to.eq("2");
  });

  it("cannot execute more than the vault holds (math/balance checks, inv 7)", async () => {
    const e = await Env.create({ deposit: USDC(10) });
    e.must(await e.requestWithdrawal(e.owner, e.rescueToken, USDC(11)));
    e.warp(3600);
    expectFail(await e.executeWithdrawal(e.owner, 0, e.rescueToken), "InsufficientVaultBalance");
    // The failed attempt rolled back: the request is still pending.
    expect(e.getWithdrawal(e.wdPda(0)).status).to.have.property("pending");
  });
});

describe("awanta H2: full security", () => {
  it("guardian can cancel and secure, but cannot withdraw, request, or change rules (inv 4)", async () => {
    const e = await Env.create();
    e.must(await e.requestWithdrawal(e.owner, e.rescueToken, USDC(500)));
    expectFail(await e.requestWithdrawal(e.guardian, e.guardianToken, USDC(1)), "NotOwner");
    expectFail(await e.withdrawSmall(e.guardian, e.guardianToken, USDC(1)), "NotOwner");
    expectFail(await e.requestConfigChange(e.guardian, { dailyLimit: USDC(5000) }), "NotOwner");
    expectFail(await e.tighten(e.guardian, USDC(1)), "NotOwner");
    // Guardian can freeze.
    e.must(await e.cancelWithdrawal(e.guardian, 0));
    expect(e.getWithdrawal(e.wdPda(0)).status).to.have.property("cancelled");
    // ...and can cancel a pending config change, but not create or apply one on its own terms.
    e.must(await e.requestConfigChange(e.owner, { dailyLimit: USDC(100) }));
    e.must(await e.cancelConfigChange(e.guardian, 0));
  });

  it("ATTACK: raising the limit and draining the same day fails (inv 2)", async () => {
    const e = await Env.create();
    // Thief holds the owner's key.
    e.must(await e.requestConfigChange(e.owner, { dailyLimit: USDC(1_000_000) }));
    expectFail(await e.applyConfigChange(e.attacker, 0), "WaitNotElapsed");
    expectFail(await e.withdrawSmall(e.owner, e.ownerToken, USDC(1000)), "ExceedsDailyLimit");
    e.warp(3599);
    expectFail(await e.applyConfigChange(e.attacker, 0), "WaitNotElapsed");
    expect(e.getVault().dailyLimit.toString()).to.eq(USDC(30).toString());
    // Owner notices and freezes it; it can never be applied afterwards.
    e.must(await e.cancelConfigChange(e.owner, 0));
    e.warp(10_000);
    expectFail(await e.applyConfigChange(e.attacker, 0), "NotPending");
    expect(e.getVault().dailyLimit.toString()).to.eq(USDC(30).toString());
    // The most the thief got today is the old daily limit.
    e.must(await e.withdrawSmall(e.owner, e.ownerToken, USDC(30)));
    expectFail(await e.withdrawSmall(e.owner, e.ownerToken, USDC(1)), "ExceedsDailyLimit");
  });

  it("ATTACK: lowering the wait also waits (inv 2)", async () => {
    const e = await Env.create();
    e.must(await e.requestConfigChange(e.owner, { waitSeconds: 60 }));
    expectFail(await e.applyConfigChange(e.attacker, 0), "WaitNotElapsed");
    expect(e.getVault().waitSeconds.toString()).to.eq("3600");
    e.warp(3600);
    e.must(await e.applyConfigChange(e.attacker, 0)); // anyone can apply after the wait
    expect(e.getVault().waitSeconds.toString()).to.eq("60");
    expectFail(await e.applyConfigChange(e.attacker, 0), "NotPending");
  });

  it("rescue account does not change without the wait; secure_all keeps the old one meanwhile (inv 2, 5)", async () => {
    const e = await Env.create();
    const evil = e.attacker.publicKey;
    e.must(await e.requestConfigChange(e.owner, { rescue: evil }));
    expect(e.getVault().rescue.toBase58()).to.eq(e.rescue.publicKey.toBase58());
    expectFail(await e.applyConfigChange(e.attacker, 0), "WaitNotElapsed");
    // Panic in the meantime still goes to the old rescue; the thief's account is refused.
    expectFail(await e.secureAll(e.owner, e.attackerToken), "InvalidTokenOwner");
    e.must(await e.secureAll(e.owner));
    expect(e.balance(e.rescueToken)).to.eq(USDC(1000));
    expect(e.balance(e.vaultToken)).to.eq(0n);
    // The pending change was created before secure_all, so it is void and cannot be applied.
    e.warp(3600);
    expectFail(await e.applyConfigChange(e.attacker, 0), "RequestVoided");
    expect(e.getVault().rescue.toBase58()).to.eq(e.rescue.publicKey.toBase58());
  });

  it("changing the guardian needs the wait (inv 2)", async () => {
    const e = await Env.create();
    e.must(await e.requestConfigChange(e.owner, { changeGuardian: true, guardian: e.attacker.publicKey }));
    expect(e.getVault().guardian.toBase58()).to.eq(e.guardian.publicKey.toBase58());
    e.warp(3600);
    e.must(await e.applyConfigChange(e.owner, 0));
    expect(e.getVault().guardian.toBase58()).to.eq(e.attacker.publicKey.toBase58());
    // Removing a guardian is also a (waiting) change.
    e.must(await e.requestConfigChange(e.owner, { changeGuardian: true, guardian: null }));
    e.warp(3600);
    e.must(await e.applyConfigChange(e.owner, 1));
    expect(e.getVault().guardian).to.eq(null);
  });

  it("invalid config requests are rejected", async () => {
    const e = await Env.create();
    expectFail(await e.requestConfigChange(e.owner, {}), "EmptyChange");
    expectFail(await e.requestConfigChange(e.owner, { waitSeconds: 1 }), "InvalidWait");
    expectFail(await e.requestConfigChange(e.owner, { rescue: e.vault }), "InvalidRescue");
    expectFail(await e.requestConfigChange(e.owner, { rescue: new (Keypair.generate().publicKey.constructor as any)(new Uint8Array(32)) }), "InvalidRescue");
    expectFail(
      await e.requestConfigChange(e.owner, { changeGuardian: true, guardian: e.owner.publicKey }),
      "InvalidGuardian"
    );
  });

  it("tightening is immediate; loosening through tighten_config is refused (inv 3)", async () => {
    const e = await Env.create();
    e.must(await e.tighten(e.owner, USDC(10), 7200));
    const v = e.getVault();
    expect(v.dailyLimit.toString()).to.eq(USDC(10).toString());
    expect(v.waitSeconds.toString()).to.eq("7200");
    expectFail(await e.tighten(e.owner, USDC(10)), "NotATightening");
    expectFail(await e.tighten(e.owner, USDC(50)), "NotATightening");
    expectFail(await e.tighten(e.owner, undefined, 3600), "NotATightening");
    expectFail(await e.tighten(e.owner), "EmptyChange");
    expectFail(await e.tighten(e.attacker, USDC(1)), "NotOwner");
    // The new, lower limit applies immediately to instant withdrawals.
    expectFail(await e.withdrawSmall(e.owner, e.ownerToken, USDC(11)), "ExceedsDailyLimit");
    e.must(await e.withdrawSmall(e.owner, e.ownerToken, USDC(10)));
    // New waits use the new, longer period.
    e.must(await e.requestWithdrawal(e.owner, e.rescueToken, USDC(100)));
    const w = e.getWithdrawal(e.wdPda(0));
    expect(w.executableAt.toNumber() - w.requestedAt.toNumber()).to.eq(7200);
  });

  it("only the owner can request config changes (inv 4)", async () => {
    const e = await Env.create();
    expectFail(await e.requestConfigChange(e.attacker, { dailyLimit: USDC(1) }), "NotOwner");
  });

  it("secure_all by the owner sends everything only to the rescue account (inv 1c, 5)", async () => {
    const e = await Env.create();
    const r = await e.secureAll(e.owner);
    e.must(r);
    expect(e.balance(e.rescueToken)).to.eq(USDC(1000));
    expect(e.balance(e.vaultToken)).to.eq(0n);
    expect(e.balance(e.ownerToken)).to.eq(USDC(10_000) - USDC(1000));
    const ev = e.events(r.logs).find((x) => x.name.toLowerCase() === "secureallTriggered".toLowerCase())!;
    expect(ev.data.amount.toString()).to.eq(USDC(1000).toString());
  });

  it("secure_all by the guardian also goes only to the rescue account", async () => {
    const e = await Env.create();
    // The guardian cannot redirect it to its own account.
    expectFail(await e.secureAll(e.guardian, e.guardianToken), "InvalidTokenOwner");
    e.must(await e.secureAll(e.guardian));
    expect(e.balance(e.rescueToken)).to.eq(USDC(1000));
    expect(e.balance(e.guardianToken)).to.eq(0n);
  });

  it("secure_all by a stranger is refused", async () => {
    const e = await Env.create();
    expectFail(await e.secureAll(e.attacker), "NotOwnerOrGuardian");
    expect(e.balance(e.vaultToken)).to.eq(USDC(1000));
  });

  it("requests created before secure_all stay void even if the vault is refilled", async () => {
    const e = await Env.create();
    e.must(await e.requestWithdrawal(e.owner, e.attackerToken, USDC(900)));
    e.must(await e.secureAll(e.owner));
    e.must(await e.deposit(e.owner, e.ownerToken, USDC(1000))); // refill
    e.warp(3600);
    expectFail(await e.executeWithdrawal(e.attacker, 0, e.attackerToken), "RequestVoided");
    // New requests after secure_all work normally.
    e.must(await e.requestWithdrawal(e.owner, e.rescueToken, USDC(100)));
    e.warp(3600);
    e.must(await e.executeWithdrawal(e.attacker, 1, e.rescueToken));
  });

  it("secure_all on an empty vault still works (no transfer)", async () => {
    const e = await Env.create({ deposit: 0n });
    e.must(await e.secureAll(e.owner));
  });

  it("a rescue token account must hold the vault's mint (inv 7)", async () => {
    // A token account of another mint cannot be used as a destination.
    const e = await Env.create();
    const fake = e.otherMintAccount(e.rescue.publicKey); // owned by the rescue wallet, wrong mint
    expectFail(await e.secureAll(e.owner, fake), "InvalidMint");
    expectFail(await e.requestWithdrawal(e.owner, fake, USDC(1)), "InvalidMint");
    expectFail(await e.withdrawSmall(e.owner, e.otherMintAccount(e.owner.publicKey), USDC(1)), "InvalidMint");
    expect(e.balance(e.vaultToken)).to.eq(USDC(1000));
  });

  it("apply_config_change updates every field after the wait and emits no loss of state", async () => {
    const e = await Env.create();
    const newRescue = Keypair.generate();
    e.must(
      await e.requestConfigChange(e.owner, {
        dailyLimit: USDC(100),
        waitSeconds: 600,
        rescue: newRescue.publicKey,
      })
    );
    e.warp(3600);
    e.must(await e.applyConfigChange(e.attacker, 0));
    const v = e.getVault();
    expect(v.dailyLimit.toString()).to.eq(USDC(100).toString());
    expect(v.waitSeconds.toString()).to.eq("600");
    expect(v.rescue.toBase58()).to.eq(newRescue.publicKey.toBase58());
  });
});
