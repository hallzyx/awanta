# The web app

Next.js 16 (App Router) and React 19, in `app/`. TypeScript, Tailwind 3. The product UI is light mode. The landing and the app do not share a layout: the landing is `app/src/app/[lang]`, the product is `app/src/app/app`.

## Routes

| Route | Screen | Chrome |
|---|---|---|
| `/`, `/en` | Landing | Marketing site |
| `/app` | Connect a wallet | Bare, no tabs |
| `/app/create` | Create a vault | Bare until a vault exists |
| `/app/home` | Balance, today's risk, the one status card, the three actions | Tabs |
| `/app/activity` | Waiting and finished movements | Tabs |
| `/app/rules` | Preset dial, rescue, trusted person, pending changes | Tabs |
| `/app/account` | Wallet, language, alerts, install, links | Tabs |
| `/app/add` | Deposit | Task, close returns home |
| `/app/withdraw` | Withdraw. Instant or "this one will wait", decided before the signature | Task |
| `/app/withdrawal` | One withdrawal on hold. `?id=` picks it. `?vault=` opens someone else's vault | Task, or bare if the visitor has no vault |
| `/app/safety` | Move the whole balance to rescue. Press and hold. | Task |
| `/app/receipt/[id]` | Receipt. `?ver=publico` hides actions | Task |
| `/app/help` | FAQ | Task, back to account |
| `/app/cash-out` | Preview of cashing out to soles. No exchange is connected | Task |

The tab bar is Home, Activity, a palm button that opens Add / Withdraw / Safety, then Rules and Account. On a wide screen the same links sit in a side column (`app/src/components/app/shell.tsx`).

### Redirects

`app/next.config.ts` redirects, with the query string preserved:

| From | To |
|---|---|
| `/app/inicio` | `/app/home` |
| `/app/movimientos` | `/app/activity` |
| `/app/reglas`, `/app/seguridad`, `/app/mas/limites` | `/app/rules` |
| `/app/cuenta`, `/app/mas` | `/app/account` |
| `/app/guardar`, `/app/recibir` | `/app/add` |
| `/app/sacar` | `/app/withdraw` |
| `/app/salvar` | `/app/safety` |
| `/app/ayuda`, `/app/mas/ayuda` | `/app/help` |
| `/app/crear` | `/app/create` |
| `/app/retiro` | `/app/withdrawal` |
| `/app/recibo/:id` | `/app/receipt/:id` |
| `/app/soles` | `/app/cash-out` |
| `/app/panel` | `/app/home` |

`/app/panel`, `/app/recibir`, `/app/seguridad`, and `/app/mas` are from an older information architecture. They were never the Spanish names of the current screens. They still redirect so old notes and old shortcuts do not 404.

## Language

Two dictionaries, `app/src/i18n/app/es.ts` and `en.ts`, and the same split for the landing. The proxy (`app/src/proxy.ts`, the Next.js 16 name for middleware) decides the language:

1. `?lang=es` or `?lang=en` sets the cookie `awanta-lang` (one year, `SameSite=Lax`) and redirects to a URL without that parameter.
2. Otherwise the cookie wins.
3. Otherwise `Accept-Language`: any `es*` is Spanish, any `en*` is English, anything else is English. A missing header does not guess. The URL decides, and the default is Spanish, so `curl /` stays Spanish.

The landing URL carries the language (`/` is Spanish via an internal rewrite to `/es`, `/en` is English). The app URL does not. The proxy copies the decision into the request header `x-awanta-lang`, and server components read that. The account screen's ES | EN control uses the same `?lang=` parameter, so it works without JavaScript.

A few strings are stored, not translated in place:

- The client writes `"Tu billetera"` as the name of the connected wallet. `nombreVisible` shows the English phrase when the UI is English.
- Movement details are Spanish sentences produced in `anchor-client.ts`. `detalleVisible` rewrites the known ones. Anything else, including a name the person typed, is shown as stored.

## Client modes

`NEXT_PUBLIC_VAULT_MODE=mock` uses `MockVaultClient`: a vault in `localStorage`, no network. Any other value, including unset, uses `AnchorVaultClient`.

The devnet client:

- Builds instructions from the IDL checked in beside the codec (`app/src/lib/solana/codec.ts`), not from a hand-written layout.
- Refuses a non-devnet RPC by URL and by genesis hash before the first send.
- Simulates, then asks the wallet to sign.
- Subscribes to the vault accounts and refreshes listeners.
- Keeps human names in `localStorage` (`app/src/lib/names.ts`). Clearing site data forgets names, not the vault.

Wallets come from Wallet Standard, plus a legacy Phantom path. Mobile browsers that have no extension get links that open Phantom or Solflare. The practice keypair (`PracticeSigner` in `app/src/lib/solana/wallets.ts`) can still be constructed by code. The connect sheet filters to external wallets only, so a visitor does not see a "continue without a wallet" choice.

## What the interface no longer says

An earlier build labeled itself "practice mode", offered a no-wallet signup, and printed "with real money this would be 12 hours". Those strings and components are gone from the screens, the landing, and the manifests. The behavior they described is not gone. Vaults are still created with a 60-second wait, and the countdown is still scaled. That is documented in [rules.md](rules.md) because it is a property of the client, not a caption.

## PWA and manifests

`app/public/manifest.webmanifest` (Spanish shortcuts) and `manifest-en.webmanifest` (English shortcuts) point at `/app/add`, `/app/withdraw`, and `/app/safety`. The service worker is `app/public/sw.js`. `next.config.ts` sends `Cache-Control: no-cache` for it so a new deploy is not stuck behind an old worker.

## Where to look in the source

| Concern | Path |
|---|---|
| Routes | `app/src/app/app/*/page.tsx` |
| Shell, tabs, actions | `app/src/components/app/shell.tsx` |
| Client interface | `app/src/lib/vault.ts` |
| Devnet implementation | `app/src/lib/anchor-client.ts` |
| Mock implementation | `app/src/lib/mock-client.ts` |
| Presets and the 60-second constant | `app/src/lib/presets.ts` |
| Scaled countdown | `app/src/lib/countdown.ts` |
| Network pin | `app/src/lib/solana/config.ts` |
| Copy | `app/src/i18n/` |
| Proxy | `app/src/proxy.ts` |
