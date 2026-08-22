# DevProof

**On-chain contributor reputation that can't be faked — because the blockchain checks your prerequisites before it lets you claim them.**

## The Problem

Open-source contributor reputation today lives on screenshots, GitHub profile links, and self-reported resume bullets. There's no portable, verifiable way to prove "I actually did this work, and someone with authority confirmed it." Even POAP-style badges don't solve this — anyone with a link can claim one regardless of whether they did the work.

## The Solution

DevProof is a Solana program that mints non-transferable, tiered contributor credentials — but only when two conditions are met **on-chain**:

1. The recipient already holds the prerequisite lower-tier credential
2. A verified project maintainer ("attestor") co-signs the mint

This turns a wallet into an honest, escalating record of real contribution history — from first PR to core maintainer status — checkable by anyone (grant committees, employers, fellowship reviewers) via a public, wallet-free verifier page.

### Credential Tiers

| Tier | Name | Requirement |
|------|------|-------------|
| 1 | First Contribution | Opened a PR |
| 2 | Merged Contributor | Had a PR merged |
| 3 | Trusted Contributor | Multiple merges / significant feature |
| 4 | Core Contributor | Commit access, attested by existing core team |

Each tier's mint instruction reads the on-chain state of the prior tier before allowing the mint to proceed — enforced inside the Anchor program itself, not trusted to the frontend.

## Architecture

### On-chain accounts (PDAs)

- **`AttestorAccount`** — seeds `["attestor", attestor_wallet]`. Registered by an admin-controlled instruction; marks a wallet as authorized to co-sign credential mints.
- **`ProgressAccount`** — seeds `["progress", wallet, credential_tier]`. Created on a successful mint; its existence is what the next tier's mint instruction checks for.

### Instructions

- **`register_attestor`** — admin-only, registers a wallet as a trusted attestor.
- **`mint_credential`** — requires the attestor's co-signature. For Tier 2+, reads the prerequisite tier's `ProgressAccount` and rejects the mint if it doesn't exist. CPIs into Token-2022 to mint a non-transferable credential with on-chain metadata (name, issuer, date).
- **`revoke_credential`** — burns the credential via the program's permanent delegate authority and closes the `ProgressAccount`, returning rent to the attestor.

### Mint authority

A single program-owned PDA (seeds `["mint_authority"]`) acts as both mint authority and permanent delegate across all credential mints — giving the program (not any individual wallet) ultimate control over issuance and revocation.

## Why This Isn't Just a POAP Clone

- **Prerequisite chains are enforced by the program**, via on-chain account reads — not by trusting the frontend to show the "right" flow. A client can't skip a tier; the instruction itself will reject the transaction.
- **Minting requires a co-signature from a registered attestor** (a real maintainer), so credentials can't be self-issued. Holding a Tier 1 credential is proof someone with authority actually attested to it.
- **Credentials are non-transferable** (Token-2022 extension), so they can't be bought, sold, or handed to someone who didn't earn them.
- **Revocable via a permanent delegate**, for fraud or dispute cases — reputation isn't permanent if it turns out to be false.

## Solving the Adoption Problem

The biggest barrier to on-chain reputation systems isn't technical — it's adoption. Maintainers won't manually sign attestations for every PR, and hiring managers won't learn to parse decentralized proofs. DevProof addresses both directly:

- **Tier 1–2 attestation is designed to run automatically** via a GitHub Action triggered on PR merge, using a project-owned service wallet as attestor. Maintainers do nothing they weren't already doing — merging a PR *is* the attestation. (Manual attestor sign-off, via the `/attestor` dashboard built for this demo, is reserved for higher tiers requiring real human judgment — Trusted/Core Contributor.)
- **The public verifier page (`/verify/[wallet]`) requires no wallet connection or crypto knowledge.** Paste a link, see a readable, verified contribution timeline — no different from clicking a GitHub profile.

## Tech Stack

- **On-chain:** Anchor (Rust), Token-2022 — non-transferable mints, metadata pointer, permanent delegate extensions
- **Client:** `@solana/web3.js` v1, `@anchor-lang/core`, Solana Wallet Adapter
- **Frontend:** Next.js 16 (App Router), TypeScript, Tailwind CSS, Framer Motion
- **Visualization:** force-directed credential graph (d3-force + custom SVG), animated live as credentials are minted
- **Deployment:** Solana devnet, Vercel

## Known Limitations

- **Revoking a credential doesn't allow re-minting the same tier to the same wallet.** `revoke_credential` burns the token and closes the `ProgressAccount`, but the underlying credential mint PDA itself is never closed — so attempting to mint that tier again to the same wallet fails with an "already in use" error. This is a scoping decision for the hackathon build, not an oversight; a production version would need a mint-closing or mint-versioning strategy to support full revoke-and-reissue.

## What's Next

- Ship the GitHub Action for automated Tier 1–2 attestation on PR merge
- Resolve the revoke/re-mint limitation (mint closure or tier versioning)
- Mainnet deployment
- Support for multiple attestors per project (currently a single hardcoded attestor wallet)

## Setup & Running Locally

### Prerequisites

- Rust, Solana CLI, Anchor CLI (via `avm`) — Anchor 1.0.2
- Node.js + pnpm
- A Solana devnet keypair with devnet SOL (airdrop via `solana airdrop`)

### On-chain program

```bash
cd programs/dev-proof
anchor build
anchor test   # runs LiteSVM tests (cargo test)
```

To deploy or upgrade on devnet:

```bash
solana program deploy target/deploy/dev_proof.so \
  --program-id target/deploy/dev_proof-keypair.json \
  --url <your devnet RPC URL> \
  --with-compute-unit-price 10000 \
  --max-sign-attempts 100
```

> Public devnet RPC (`api.devnet.solana.com`) is unreliable under congestion. A dedicated devnet RPC provider (e.g. Helius) is recommended — set it via `--url` above, or as `HELIUS_DEVNET_URL` in a local `.env` (gitignored) for scripts.

### Frontend

```bash
cd dev-proof-app
pnpm install
pnpm dev
```

Create a `.env.local` in `dev-proof-app/` with: NEXT_PUBLIC_HELIUS_DEVNET_URL=<your devnet RPC URL>

Open [http://localhost:3000](http://localhost:3000).