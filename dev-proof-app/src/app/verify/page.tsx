"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PublicKey } from "@solana/web3.js";

export default function VerifyIndexPage() {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [invalid, setInvalid] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const key = new PublicKey(input.trim());
      setInvalid(false);
      router.push(`/verify/${key.toBase58()}`);
    } catch {
      setInvalid(true);
    }
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-24 text-center">
      <div className="flex flex-col gap-3 max-w-md">
        <p className="font-mono text-xs uppercase tracking-widest text-text-dim">
          Public verifier
        </p>
        <h1 className="text-2xl font-semibold text-text sm:text-3xl">
          Check any contributor&apos;s credential history
        </h1>
        <p className="text-sm text-text-dim">
          Paste a wallet address — no wallet connection or crypto knowledge
          needed on your end.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-md flex-col gap-2 sm:flex-row"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setInvalid(false);
          }}
          placeholder="Wallet address"
          className="flex-1 rounded-md border border-border bg-surface px-3 py-2 font-mono text-sm text-text placeholder:text-text-dim focus:border-signal focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-md bg-signal px-4 py-2 text-sm font-medium text-bg hover:opacity-90"
        >
          Verify
        </button>
      </form>

      {invalid && (
        <p className="text-sm text-red-400">
          That doesn&apos;t look like a valid Solana wallet address.
        </p>
      )}
    </div>
  );
}