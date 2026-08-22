"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useWallet } from "@solana/wallet-adapter-react";
import { Reveal } from "@/components/Reveal";
import { HeroCredentialDemo } from "@/components/HeroCredentialDemo";
import { tierName } from "@/lib/tierName";

const WalletMultiButton = dynamic(
  () =>
    import("@solana/wallet-adapter-react-ui").then(
      (mod) => mod.WalletMultiButton
    ),
  { ssr: false }
);

const TIER_DESCRIPTIONS: Record<number, string> = {
  1: "Opened your first pull request",
  2: "Had a pull request merged",
  3: "Multiple merges, or a significant feature shipped",
  4: "Commit access, attested by the existing core team",
};

export default function Home() {
  const { publicKey, connected } = useWallet();

  return (
    <div className="flex flex-1 flex-col">
      {/* Hero */}
      <section className="grid gap-12 px-6 pb-20 pt-20 sm:pt-28 md:grid-cols-2 md:items-center md:gap-8 md:px-12 lg:px-20">
        <div className="flex flex-col gap-8">
          <p className="font-mono text-xs uppercase tracking-widest text-text-dim">
            Open source credentials · Solana devnet
          </p>
          <h1 className="text-3xl font-semibold leading-[1.1] text-text sm:text-[40px]">
            A contribution history no one can fake
          </h1>
          <p className="max-w-md text-sm text-text-dim sm:text-base">
            DevProof turns real open-source contribution history into a
            credential that lives on-chain. Prerequisite-gated, signed by
            a maintainer, and checked by the network instead of taken on
            faith.
          </p>

          <div className="mt-2 flex flex-col items-start gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <WalletMultiButton />
              <Link
                href="/dashboard"
                className="font-mono text-sm text-signal hover:underline"
              >
                Go to dashboard →
              </Link>
            </div>
            <p className="font-mono text-xs text-text-dim">
              {connected && publicKey
                ? `Connected: ${publicKey.toBase58()}`
                : "Not connected"}
            </p>
          </div>
        </div>

        <div className="bg-node-grid rounded-lg border border-border p-6">
          <p className="mb-2 font-mono text-xs uppercase tracking-widest text-text-dim">
            A live look at a credential chain
          </p>
          <HeroCredentialDemo />
          <p className="mt-2 font-mono text-xs text-text-dim">
            tier 1–2 unlocked · tier 3–4 wait on a maintainer&apos;s signature
          </p>
        </div>
      </section>

      {/* Problem — contrast layout */}
      <section className="border-t border-border bg-surface px-6 py-20 md:px-12 lg:px-20">
        <Reveal>
          <div className="grid gap-10 md:grid-cols-2 md:items-center">
            <div className="flex flex-col gap-4">
              <p className="font-mono text-xs uppercase tracking-widest text-pending">
                The problem
              </p>
              <h2 className="text-2xl font-semibold text-text sm:text-3xl">
                Anyone can screenshot a resume line
              </h2>
              <p className="text-sm text-text-dim sm:text-base">
                A GitHub link. A PDF. A LinkedIn badge. None of it proves the
                work happened, and none of it proves anyone who mattered
                checked it. Even POAP-style badges fall apart here, holding
                a link isn&apos;t the same as having earned it.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg border border-dashed border-border p-4">
                <p className="font-mono text-xs uppercase tracking-widest text-text-dim">
                  Screenshot
                </p>
                <ul className="mt-3 flex flex-col gap-2 text-xs text-text-dim">
                  <li>Self-reported</li>
                  <li>Anyone can claim it</li>
                  <li>Nothing to check</li>
                </ul>
              </div>
              <div className="rounded-lg border border-verified p-4">
                <p className="font-mono text-xs uppercase tracking-widest text-verified">
                  DevProof credential
                </p>
                <ul className="mt-3 flex flex-col gap-2 text-xs text-text">
                  <li>Enforced on-chain</li>
                  <li>Signed by a maintainer</li>
                  <li>Checkable by anyone</li>
                </ul>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Solution */}
      <section className="px-6 py-20 md:px-12 lg:px-20">
        <Reveal>
          <div className="flex max-w-2xl flex-col gap-4">
            <p className="font-mono text-xs uppercase tracking-widest text-verified">
              The fix
            </p>
            <h2 className="text-2xl font-semibold text-text sm:text-3xl">
              The chain checks. Not the frontend.
            </h2>
            <p className="text-sm text-text-dim sm:text-base">
              Every mint reads your wallet&apos;s prior-tier credential
              straight from on-chain state before it&apos;s allowed to
              proceed, and requires a co-signature from a registered
              maintainer. Edit the webpage all you want; the gate lives
              inside the program, not the browser.
            </p>
            {/* <p className="font-mono text-xs text-text-dim">
              // prerequisite check happens inside mint_credential, not in React
            </p> */}
          </div>
        </Reveal>
      </section>

      {/* Tiers — horizontal chain, each one explained */}
      <section className="border-t border-border bg-surface px-6 py-20 md:px-12 lg:px-20">
        <Reveal>
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
              <p className="font-mono text-xs uppercase tracking-widest text-text-dim">
                How it escalates
              </p>
              <h2 className="text-2xl font-semibold text-text sm:text-3xl">
                Four tiers, each unlocked by the one before it
              </h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((t) => (
                <div
                  key={t}
                  className="flex flex-col gap-2 border-l-2 border-signal pl-4"
                >
                  <span className="font-mono text-xs text-text-dim">
                    tier {t}
                  </span>
                  <span className="text-sm font-medium text-text">
                    {tierName(t)}
                  </span>
                  <span className="text-xs text-text-dim">
                    {TIER_DESCRIPTIONS[t]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* Adoption — right-aligned, pull quote */}
      <section className="px-6 py-20 md:px-12 lg:px-20">
        <Reveal>
          <div className="ml-auto flex max-w-2xl flex-col items-end gap-4 text-right">
            <p className="font-mono text-xs uppercase tracking-widest text-signal">
              Why this actually gets used
            </p>
            <h2 className="text-2xl font-semibold text-text sm:text-3xl">
              Maintainers already do the hard part — merging a PR
            </h2>
            <p className="text-sm text-text-dim sm:text-base">
              Tier 1–2 attestation runs through a GitHub Action the moment a
              PR merges, signed by a project-owned service wallet, no extra
              step for maintainers. Manual sign-off is saved for Trusted and
              Core Contributor, where a human actually needs to vouch for
              judgment.
            </p>
            <p className="border-r-2 border-signal pr-4 text-lg text-text">
              &ldquo;Merging the PR already is the attestation.&rdquo;
            </p>
            <p className="text-sm text-text-dim sm:text-base">
              And the other side needs even less: a hiring manager pastes a
              wallet address into the verifier page. No wallet, no crypto
              knowledge, just a readable history.
            </p>
            <Link
              href="/verify"
              className="rounded-md border border-signal px-5 py-2.5 font-mono text-sm font-medium text-signal transition-colors hover:bg-signal hover:text-bg"
            >
              See the public verifier →
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}