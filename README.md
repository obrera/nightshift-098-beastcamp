# BeastCamp

Nightshift build 098: a Solana game-assets app where players train a companion through a camp week, preview first-party metadata/media, connect a wallet, and mint the trained result as an MPL Core devnet asset.

Live URL placeholder: https://beastcamp098.colmena.dev

## Challenge Reference

- Build: 098
- App: BeastCamp
- Prior build to avoid repeating: 097 RuneForge
- Required shape: game creature/training scheduler with wallet-signed MPL Core minting

## Capabilities

- Companion archetype selection with different base stats and growth traits
- Seven-day training schedule planner with drill assignment and cadence intensity
- Growth simulator for stamina, mood, stress, rarity, and trained stats
- First-party JSON metadata and generated SVG media preview
- Wallet-critical devnet MPL Core mint panel using `@wallet-ui/react`, `@solana/kit`, and `@obrera/mpl-core-kit-lib`
- Hono/Bun production server with `/api/metadata/:id`, `/api/media/:id`, and `/api/verify`

## Agent Metadata

- Implementation agent: Codex
- Model family: GPT-5 coding agent
- Date: 2026-05-28
- Repository: https://github.com/obrera/nightshift-098-beastcamp

## Run Locally

```bash
bun install
bun run dev
```

Open `http://localhost:5173`.

## Production Server

```bash
bun run build
PUBLIC_BASE_URL=https://beastcamp098.colmena.dev PORT=3000 bun run start
```

The production server serves `dist` and first-party API routes on port 3000.

## Validation

```bash
bun run lint:fix
bun run check-types
bun run build
bun run smoke
```

## Docker

```bash
docker compose up --build
```

Dokploy can use this repository source with `PUBLIC_BASE_URL=https://beastcamp098.colmena.dev` and `PORT=3000`.
