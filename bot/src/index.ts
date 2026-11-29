import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { Bot } from "grammy";
import { Connection, PublicKey } from "@solana/web3.js";
import { BorshCoder, EventParser, Idl } from "@coral-xyz/anchor";
import { LinkStore } from "./links.js";
import { fmtTime, fmtUsdc, msg } from "./messages.js";

const env = (k: string, d = "") => process.env[k] ?? d;
const TOKEN = env("TELEGRAM_BOT_TOKEN");
const RPC = env("SOLANA_RPC_URL", "https://api.devnet.solana.com");
const PROGRAM_ID = env("PROGRAM_ID");
const IDL_PATH = env("IDL_PATH", "/app/idl/awanta.json");
const APP_URL = env("PUBLIC_APP_URL");
const PORT = Number(env("PORT", "3001"));
const store = new LinkStore(env("DATA_DIR", "./data"));

const short = (pk: string) => `…${pk.slice(-4)}`;
const frenarLink = (vault: string) => `${APP_URL}/app/withdrawal?vault=${vault}`;

// --- Telegram ---------------------------------------------------------
const bot = TOKEN ? new Bot(TOKEN) : null;

bot?.command("start", async (ctx) => {
  // Deep link: t.me/<bot>?start=<vaultPubkey>  (the web app builds it)
  const vaultKey = ctx.match?.trim();
  if (vaultKey) {
    try {
      new PublicKey(vaultKey);
      store.add(vaultKey, ctx.chat.id);
      await ctx.reply(msg.linked);
      await ctx.reply(msg.testAlert);
      return;
    } catch {
      /* fall through to welcome */
    }
  }
  await ctx.reply(msg.welcome);
});

const notify = async (owner: string, text: string) => {
  if (!bot) return console.log(`[dry-run] ${owner}: ${text}`);
  for (const chat of store.chatsFor(owner)) {
    await bot.api.sendMessage(chat, text).catch((e) => console.error("send failed", e));
  }
};

// --- Chain listener ---------------------------------------------------
function startListener() {
  if (!PROGRAM_ID) return console.warn("PROGRAM_ID not set: chain listener disabled");
  if (!existsSync(IDL_PATH)) return console.warn(`IDL not found at ${IDL_PATH}: listener disabled`);

  const idl = JSON.parse(readFileSync(IDL_PATH, "utf8")) as Idl;
  const parser = new EventParser(new PublicKey(PROGRAM_ID), new BorshCoder(idl));
  const connection = new Connection(RPC, "confirmed");

  connection.onLogs(new PublicKey(PROGRAM_ID), async ({ logs, err }) => {
    if (err) return;
    for (const ev of parser.parseLogs(logs)) {
      // Field names follow programs/awanta events; adjust here if the IDL differs.
      const d = ev.data as Record<string, any>;
      // Events carry the vault PDA (not the owner), so alerts are keyed by vault.
      const vault = String(d.vault ?? "");
      const owner = vault;
      if (!vault) continue;
      switch (ev.name.toLowerCase()) {
        case "withdrawalrequested":
          await notify(owner, msg.withdrawalRequested(fmtUsdc(String(d.amount)), short(String(d.destination)),
            fmtTime(Number(d.executableAt ?? d.executable_at)), frenarLink(vault)));
          break;
        case "withdrawalcancelled":
          await notify(owner, msg.withdrawalCancelled(fmtUsdc(String(d.amount))));
          break;
        case "withdrawalexecuted":
          await notify(owner, msg.withdrawalExecuted(fmtUsdc(String(d.amount)), short(String(d.destination))));
          break;
        case "configchangerequested":
          await notify(owner, msg.configChangeRequested(
            fmtTime(Number(d.executableAt ?? d.executable_at)), frenarLink(vault)));
          break;
        case "securealltriggered":
          await notify(owner, msg.secureAll(fmtUsdc(String(d.amount)), short(String(d.rescue ?? d.destination))));
          break;
      }
    }
  }, "confirmed");
  console.log(`Listening to ${PROGRAM_ID} on ${RPC}`);
}

// --- Health + boot ----------------------------------------------------
createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "content-type": "application/json" });
    return res.end(JSON.stringify({ ok: true }));
  }
  res.writeHead(404).end();
}).listen(PORT, () => console.log(`health on :${PORT}`));

startListener();
bot?.start({ onStart: (me) => console.log(`Telegram bot @${me.username} up`) });
if (!bot) console.warn("TELEGRAM_BOT_TOKEN not set: running in dry-run mode");
