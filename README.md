# Awanta

> **Tu app de pagos es para gastar; Awanta es para guardar.**
> Un baúl de dólares digitales (USDC) en Solana: lo pequeño sale al instante, lo grande espera, y tú decides si sale.

Proyecto para la Dev3Pack Global Hackathon (Solana), 27–29 nov 2026. Todo se construye durante la hackathon.
Producto completo en [`docs/PRD.md`](docs/PRD.md); diseño en [`docs/design/`](docs/design/).

## Estado

| Pieza | Carpeta | Estado |
|---|---|---|
| Programa Solana (Rust/Anchor) | `programs/` | H1–H2 implementados, 30 tests locales, desplegado en devnet |
| Landing + web app (Next.js) | `app/` | Landing y pantallas con datos simulados |
| Bot de alertas (Telegram + listener) | `bot/` | Esqueleto que compila; falta IDL |
| Despliegue (Dokploy) | `docker-compose.yml` | Listo |

**Programa en devnet:** [`ARvxHjkkjL4SiAvxeFYMPJF28kUBNcD3ajABcXo8unb3`](https://explorer.solana.com/address/ARvxHjkkjL4SiAvxeFYMPJF28kUBNcD3ajABcXo8unb3?cluster=devnet)
**USDC de prueba (Modo práctica, no es USDC real):** [`2ffGpAmpTHJENabd2NkCTwyNqh3npUtQiLM4VN1y2z6W`](https://explorer.solana.com/address/2ffGpAmpTHJENabd2NkCTwyNqh3npUtQiLM4VN1y2z6W?cluster=devnet)
El programa es actualizable (prototipo sin auditoría); solo devnet.

## Qué puede y qué NO puede hacer Awanta

- Las reglas viven en el programa on-chain: ningún servidor, ni el equipo de Awanta, puede saltárselas ni mover tu plata.
- Solo protege lo que está **dentro del baúl**. Lo que sale al instante (dentro del límite diario) se pierde si roban la cuenta.
- La espera no sirve si no miras tus alertas.
- **Programa sin auditoría, solo devnet / Modo práctica.** No hay promesas de seguro ni de garantía.

## Despliegue con Dokploy

`docker-compose.yml` usa `expose` y **no** `ports`: Traefik (Dokploy) enruta por dominio.

1. Crea una aplicación *Docker Compose* apuntando a este repo.
2. En *Environment* carga las variables de [`.env.example`](.env.example) (el token de Telegram va solo ahí).
3. En *Domains* asigna un dominio al servicio `web` (puerto `3000`). El servicio `bot` no necesita dominio.

## Desarrollo local

```bash
cd app && npm install && npm run dev      # web en http://localhost:3000
cd bot && npm install && npm run dev      # bot (sin token corre en modo dry-run)
anchor build && anchor test               # programa (requiere Solana CLI y Anchor)
```

## Convenciones

Commits en inglés con [Conventional Commits](https://www.conventionalcommits.org/). Licencia MIT.
