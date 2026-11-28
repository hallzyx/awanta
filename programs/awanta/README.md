# Awanta on-chain program (Anchor 0.32)

Reglas del baúl hechas cumplir on-chain: **lo pequeño sale al instante, lo grande espera**.
Cubre H1 + H2 del PRD (secciones 11 y 12).

- **Program ID:** `ARvxHjkkjL4SiAvxeFYMPJF28kUBNcD3ajABcXo8unb3` (**ID local de desarrollo, NO desplegado**;
  su keypair vive en `target/deploy/` y no se versiona). Para devnet: `anchor keys sync` (o cambiar
  `declare_id!` + `Anchor.toml`) y `anchor deploy --provider.cluster devnet`; luego poner la dirección real aquí.
- **Estado:** solo devnet / Modo práctica. Sin auditoría.

## Cómo compilar y probar

```bash
# Toolchain usado: Agave/solana-cli 4.4.2, anchor-cli 0.32.1, Node 22
anchor build                 # SBF + IDL (target/idl/awanta.json)
npm install
npm run build:test           # compila con --arch v0 (ver nota) y deja target/deploy/awanta.so
npm test                     # 30 tests con LiteSVM + mocha (sin validador)
```

Nota: `anchor build` con este Agave genera SBPF v3, que `litesvm@0.8.0` aún no carga; por eso los tests usan
`npm run build:test` (SBPF v0, mismo código fuente). Los tests también necesitan `target/idl/awanta.json`
(de `anchor build`). El reloj se controla con `svm.setClock`, así que la espera y la ventana diaria se prueban sin dormir.

## Modelo de cuentas (PDAs)

| Cuenta | Semillas | Campos clave |
|---|---|---|
| `Vault` | `["vault", owner]` | owner, mint, guardian (opcional), rescue (wallet), daily_limit, wait_seconds, window_start, spent_in_window, withdrawal_count, config_change_count, secure_nonce, bump |
| `PendingWithdrawal` | `["wd", vault, id u64 LE]` | amount, destination (token account fijado), requested_at, executable_at, status, secure_nonce |
| `PendingConfigChange` | `["cfg", vault, id u64 LE]` | nuevos valores opcionales (límite, espera, rescue, guardian), executable_at, status, secure_nonce |

El token account del baúl es el ATA del PDA `Vault` para el mint. `status`: `Pending | Done | Cancelled`.
Un baúl por dueño (semilla del PRD). Las solicitudes no se cierran (renta no recuperada; decisión consciente para conservar el recibo público).

## Instrucciones y quién puede qué

| Instrucción | Quién firma | Qué hace |
|---|---|---|
| `create_vault(daily_limit, wait_seconds, rescue, guardian?)` | dueño | Crea baúl + ATA. Espera entre 60 s y 30 días (60 s = Modo práctica) |
| `deposit(amount)` | cualquiera con USDC | Transfiere al baúl |
| `withdraw_small(amount)` | dueño | Hasta el límite restante de la ventana de 24 h, **solo a una cuenta del dueño** |
| `request_withdrawal(amount)` | dueño | Crea solicitud; destino fijo; `executable_at = ahora + wait_seconds` |
| `execute_withdrawal` | cualquiera, tras la espera | Envía al destino fijado; una sola vez |
| `cancel_withdrawal` | dueño o persona de confianza | Frena una solicitud pendiente |
| `secure_all` | dueño o persona de confianza | Todo el saldo a la cuenta de rescate; invalida solicitudes previas |
| `request_config_change(params)` | dueño | Cambios que aflojan (límite, espera, rescate, persona de confianza), con espera |
| `apply_config_change` | cualquiera, tras la espera | Aplica el cambio |
| `cancel_config_change` | dueño o persona de confianza | Cancela el cambio |
| `tighten_config(limit?, wait?)` | dueño | Solo endurece (límite menor y/o espera mayor), inmediato |

Decisiones de diseño: la ventana diaria se reinicia cuando pasan 24 h desde su inicio (no a medianoche).
`secure_all` incrementa `secure_nonce`: solicitudes (retiros y cambios) creadas antes quedan inválidas
(`RequestVoided`) aunque el baúl se vuelva a llenar. Un cambio aplicado reemplaza los valores guardados en la
solicitud, aunque el dueño haya endurecido después; por eso conviene cancelarlo si ya no se quiere.

## Eventos

`VaultCreated, Deposited, SmallWithdrawal, WithdrawalRequested, WithdrawalCancelled, WithdrawalExecuted,
SecureAllTriggered, ConfigChangeRequested, ConfigChangeApplied, ConfigChangeCancelled, ConfigTightened`.

## Códigos de error (6000+)

`NotOwner, NotOwnerOrGuardian, ZeroAmount, ExceedsDailyLimit, WaitNotElapsed, NotPending, RequestVoided,
InvalidMint, InvalidTokenOwner, DestinationMismatch, InvalidDestination, InvalidWait, InvalidRescue,
InvalidGuardian, EmptyChange, NotATightening, MathOverflow, InsufficientVaultBalance`.

## Invariantes (PRD 12.3) y dónde se prueban (`tests/awanta.ts`)

| # | Invariante | Tests |
|---|---|---|
| 1 | Fondos solo a: dueño (límite), destino de solicitud vencida, rescate | "small withdrawal cannot target an account that is not the owner's"; "large withdrawal waits… fixed destination" (`DestinationMismatch`); "secure_all … only to the rescue account" (owner y guardian); "rescue account does not change without the wait" |
| 2 | Subir límite / bajar espera / cambiar rescate o persona de confianza siempre espera | "ATTACK: raising the limit and draining the same day fails"; "ATTACK: lowering the wait also waits"; "rescue account does not change without the wait"; "changing the guardian needs the wait" |
| 3 | Endurecer es inmediato | "tightening is immediate; loosening through tighten_config is refused" |
| 4 | Persona de confianza nunca crea retiros ni cambia reglas | "guardian can cancel and secure, but cannot withdraw, request, or change rules"; "only the owner can create withdrawal requests"; "only the owner can request config changes" |
| 5 | `secure_all` inofensivo aunque lo active un atacante | "secure_all by a stranger is refused"; "secure_all by the guardian … only to the rescue"; destino atacante → `InvalidTokenOwner` |
| 6 | Frenada o ejecutada no se reejecuta | "a cancelled request is never executed"; ejecutar dos veces → `NotPending`; "requests created before secure_all stay void" |
| 7 | Validación de mint, signers y desbordes | "anyone can deposit; wrong mint…"; "a rescue token account must hold the vault's mint"; "cannot execute more than the vault holds"; "zero amounts are rejected"; sumas con `checked_*` |

Criterios H1 cubiertos: retiro chico, retiro grande con espera, ejecutar antes de tiempo falla, frenado no ejecuta,
reinicio de ventana ("daily window resets after 24 h").

## Riesgos conocidos

- Sin auditoría; solo devnet.
- Lo que sale dentro del límite diario se pierde si roban la llave del dueño (por diseño).
- Si la cuenta de rescate es incorrecta o su token account no existe, `secure_all` falla: crearla/validarla en el onboarding.
- Un destino de retiro grande es un token account concreto; si su dueño lo cierra antes de ejecutar, la ejecución falla (se puede cancelar y repetir).
- Mint con autoridad de congelación (USDC real) podría congelar el ATA del baúl; fuera del control del programa.
