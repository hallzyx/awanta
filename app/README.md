# Awanta web

Landing and vault app. Next.js 16, React 19, TypeScript, Tailwind 3.

The product behavior, the route table, and the reason the on-screen wait is not the on-chain wait are in the repository docs:

- [../docs/app.md](../docs/app.md) — routes, language, client modes
- [../docs/flows.md](../docs/flows.md) — what each screen signs
- [../docs/architecture.md](../docs/architecture.md) — diagrams
- [../docs/running.md](../docs/running.md) — environment and Docker

## Scripts

```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck
npm run lint
npm run build && npm start
```

`NEXT_PUBLIC_*` variables are baked in at build time. See `.env.example` at the repository root. The default talks to the devnet program. `NEXT_PUBLIC_VAULT_MODE=mock` stays in the browser.

## Layout

```text
src/app/[lang]          landing (Spanish at /, English at /en)
src/app/app             product routes: home, activity, rules, account, add, withdraw, withdrawal, safety, receipt, help, cash-out, create
src/app/api/faucet      optional devnet drip, off unless FAUCET_PRIVATE_KEY is set
src/proxy.ts            language cookie and x-awanta-lang
src/components/app      shell, screens' shared widgets
src/components/landing  marketing page
src/i18n                es and en dictionaries
src/lib/vault.ts        the client interface the screens call
src/lib/anchor-client.ts
src/lib/mock-client.ts
src/lib/countdown.ts    scaled clock
src/lib/presets.ts      100/30/10 USDC and 12/24/72 h, plus the 60 s chain wait
src/lib/solana          devnet pin, IDL codec, token helpers, wallets
```

Old Spanish paths redirect to these. The list is in `next.config.ts` and in [../docs/app.md](../docs/app.md).
