"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useWallet } from "@solana/wallet-adapter-react";
import { Reveal } from "@/components/Reveal";
import { tierName } from "@/lib/tierName";

const WalletMultiButton = dynamic(
  () =>
    import("@solana/wallet-adapter-react-ui").then(
      (mod) => mod.WalletMultiButton
    ),
  { ssr: false }
);

export default function Home() {
  const { publicKey, connected } = useWallet();

  return (
    <div className="flex flex-1 flex-col">
      {/* Hero */}
      <section className="flex flex-col items-center gap-6 px-6 pb-20 pt-24 text-center sm:pt-32">
        <p className="font-mono text-xs uppercase tracking-widest text-text-dim">
          Solana devnet
        </p>
        <h1 className="max-w-2xl text-4xl font-semibold leading-tight text-text sm:text-5xl">
          Contributor reputation the blockchain checks before you can claim it
        </h1>
        <p className="max-w-xl text-sm text-text-dim sm:text-base">
          DevProof mints a credential only when two things are true on-chain:
          you already hold the tier below it, and a maintainer signed to
          confirm the work.
        </p>

        <div className="mt-2 flex flex-col items-center gap-2">
          <WalletMultiButton />
          <p className="font-mono text-xs text-text-dim">
            {connected && publicKey
              ? `Connected: ${publicKey.toBase58()}`
              : "Not connected"}
          </p>
        </div>

        <Link
          href="/dashboard"
          className="font-mono text-sm text-signal hover:underline"
        >
          Go to dashboard →
        </Link>
      </section>

      {/* Problem */}
      <section className="border-t border-border bg-surface px-6 py-20">
        <Reveal>
          <div className="mx-auto flex max-w-2xl flex-col gap-4">
            <p className="font-mono text-xs uppercase tracking-widest text-pending">
              The problem
            </p>
            <h2 className="text-2xl font-semibold text-text sm:text-3xl">
              Right now, contributor reputation lives on screenshots
            </h2>
            <p className="text-sm text-text-dim sm:text-base">
              A GitHub profile link, a resume bullet, a self-reported list of
              projects — none of it proves the work happened, and none of it
              proves anyone with authority checked. POAP-style badges don&apos;t
              fix this either: anyone holding a link can claim one, whether or
              not they did the work it claims to represent.
            </p>
          </div>
        </Reveal>
      </section>

      {/* Solution */}
      <section className="px-6 py-20">
        <Reveal>
          <div className="mx-auto flex max-w-2xl flex-col gap-4">
            <p className="font-mono text-xs uppercase tracking-widest text-verified">
              The fix
            </p>
            <h2 className="text-2xl font-semibold text-text sm:text-3xl">
              Two conditions, enforced by the program — not the frontend
            </h2>
            <p className="text-sm text-text-dim sm:text-base">
              Every mint instruction reads your wallet&apos;s prior-tier
              credential directly from on-chain state before it&apos;s allowed
              to proceed, and requires a co-signature from a registered
              project maintainer. Nothing about the gating is client-side —
              you can&apos;t spoof it by editing a webpage, because the check
              lives inside the Anchor program itself.
            </p>
          </div>
        </Reveal>
      </section>

      {/* Tiers — a real sequence, numbering is earned here */}
      <section className="border-t border-border bg-surface px-6 py-20">
        <Reveal>
          <div className="mx-auto flex max-w-2xl flex-col gap-8">
            <div className="flex flex-col gap-2">
              <p className="font-mono text-xs uppercase tracking-widest text-text-dim">
                How it escalates
              </p>
              <h2 className="text-2xl font-semibold text-text sm:text-3xl">
                Each tier is a prerequisite for the next
              </h2>
            </div>

            <ol className="flex flex-col gap-4">
              {[1, 2, 3, 4].map((t) => (
                <li
                  key={t}
                  className="flex items-baseline gap-4 border-l-2 border-border pl-4"
                >
                  <span className="font-mono text-sm text-text-dim">
                    0{t}
                  </span>
                  <span className="text-sm text-text sm:text-base">
                    {tierName(t)}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </section>

      {/* Adoption story */}
      <section className="px-6 py-20">
        <Reveal>
          <div className="mx-auto flex max-w-2xl flex-col gap-4">
            <p className="font-mono text-xs uppercase tracking-widest text-signal">
              Why this actually gets used
            </p>
            <h2 className="text-2xl font-semibold text-text sm:text-3xl">
              Maintainers don&apos;t sign up for more work, and reviewers
              don&apos;t learn crypto
            </h2>
            <p className="text-sm text-text-dim sm:text-base">
              Tier 1–2 attestation runs through a GitHub Action triggered on
              PR merge, using a project-owned service wallet — merging a PR
              already is the attestation. Manual sign-off is reserved for
              Trusted and Core Contributor, where a human actually needs to
              vouch for judgment, not just commit count.
            </p>
            <p className="text-sm text-text-dim sm:text-base">
              And on the other side, a hiring manager or grant reviewer
              doesn&apos;t need a wallet at all — the verifier page renders any
              contributor&apos;s credential history from a plain link.
            </p>
            <Link
              href="/verify"
              className="mt-1 font-mono text-sm text-signal hover:underline"
            >
              See the public verifier →
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}