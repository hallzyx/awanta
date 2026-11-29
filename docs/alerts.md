# Alerts

The wait only protects money if a person hears about it. The bot is that doorbell. It is not a second signer.

Source: `bot/src/index.ts`, `bot/src/links.ts`, `bot/src/messages.ts`.

## What it stores

`LinkStore` is a JSON file (`DATA_DIR/links.json`, default `./data`). The key is the vault address the person sent to `/start`. The value is a list of Telegram chat ids. There is no user table, no wallet, and no copy of a withdrawal.

Losing the file means those chats stop receiving messages. It does not change the vault. The chain has no idea the file exists.

## How a chat gets attached

The account screen builds `https://t.me/<NEXT_PUBLIC_BOT_USERNAME>?start=<vaultPda>` when the username is configured (`telegramLink` in `app/src/lib/solana/config.ts`). Telegram delivers the vault pubkey as the argument of `/start`. The bot checks that it parses as a pubkey, then appends `ctx.chat.id` under that address.

If `/start` has no argument, the bot sends a short welcome and tells the person to turn alerts on from the app.

Without `TELEGRAM_BOT_TOKEN` the process still boots. It logs the message it would have sent and labels the line `dry-run`. The listener can still be disabled, separately, if `PROGRAM_ID` is empty or the IDL file is missing.

## How a chain event becomes a message

```mermaid
sequenceDiagram
  participant Program
  participant RPC as Devnet RPC
  participant Bot
  participant Store as links.json
  participant TG as Telegram

  Program->>RPC: emit WithdrawalRequested
  RPC->>Bot: onLogs, confirmed
  Bot->>Bot: EventParser over the IDL
  Bot->>Store: chats for this vault PDA
  Store-->>Bot: chat ids
  Bot->>TG: English message plus a stop link
```

The subscription is `connection.onLogs(programId)`. Failed transactions are ignored. The parser is Anchor's `EventParser` over the IDL at `IDL_PATH` (default `/app/idl/awanta.json` inside the container).

Events the bot forwards:

| Event | Message |
|---|---|
| `WithdrawalRequested` | Amount, destination (last 4 characters), the time it can leave, and a stop link |
| `WithdrawalCancelled` | Amount, and that the money is still in the vault |
| `WithdrawalExecuted` | Amount and destination |
| `ConfigChangeRequested` | When the looser rules would apply, and a stop link |
| `SecureAllTriggered` | Amount and the rescue destination |

Amounts are base units divided by 10^6, formatted `en-US`. Times are formatted in `America/Lima` with an English locale. Copy is English, the same vocabulary as the English UI (vault, stop, rescue account). The bot does not read `awanta-lang`, so a Spanish session in the app still gets English messages.

The stop link is:

```text
${PUBLIC_APP_URL}/app/withdrawal?vault=${vaultPda}
```

The page loads that vault even when the visitor's own wallet has no vault, and shows the withdrawal that becomes ready first. Signing `cancel_withdrawal` still requires the owner or the trusted person. The link alone moves nothing.

Messages that were sent before the routes were renamed used `/app/retiro?vault=…`. That path redirects to `/app/withdrawal` and keeps the query.

The event field the bot keys on is `vault`, the PDA, not the owner's wallet. That matches the `/start` payload, which is also the vault PDA. If a future event only carried the owner, alerts would silently stop matching. The current events include `vault`.

## What the bot does not do

- It does not stop, execute, or rescue. There is no key in the process with which it could.
- It does not retry forever and it does not queue. A `sendMessage` failure is logged and dropped.
- It does not page through history. It hears logs from the moment it connected. A withdrawal requested while the bot was down is not backfilled. The app still shows it, because the app reads the account.
- It is not authenticated beyond "Telegram gave us this chat id, and someone typed this pubkey". Anyone who knows a vault address can subscribe their own chat to its alerts. Alerts are notifications, not secrets: the same facts are on the public ledger. They should not be treated as a private channel.

## Health

The process listens on `PORT` (default 3001). `GET /health` returns `{"ok": true}`. Everything else is 404. In Docker this is the healthcheck. The bot does not need a public URL.
