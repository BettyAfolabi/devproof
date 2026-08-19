"use client";

import { useEffect, useState } from "react";
import { PublicKey } from "@solana/web3.js";
import { useDevProofProgramReadOnly } from "./useDevProofProgramReadOnly";
import type { ProgressAccountData } from "./useProgressAccounts";

export function useProgressAccountsReadOnly(wallet: PublicKey | null) {
  const { program } = useDevProofProgramReadOnly();
  const [accounts, setAccounts] = useState<ProgressAccountData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!wallet) {
      return;
    }

    let cancelled = false;

    (async () => {
      setLoading(true);
      setError(null);

      try {
        const results = await program.account.progressAccount.all([
          {
            memcmp: {
              offset: 8,
              bytes: wallet.toBase58(),
            },
          },
        ]);

        if (cancelled) return;

        const parsed = results.map((r) => ({
          publicKey: r.publicKey,
          wallet: r.account.wallet,
          tier: r.account.tier,
          mint: r.account.mint,
          attestor: r.account.attestor,
          mintedAt: r.account.mintedAt.toNumber(),
          bump: r.account.bump,
        }));
        setAccounts(parsed);
      } catch (err) {
        if (cancelled) return;
        console.error("Failed to fetch ProgressAccounts (read-only):", err);
        setError(err instanceof Error ? err.message : "Failed to fetch credentials");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [program, wallet]);

    const effectiveAccounts = wallet ? accounts : [];

  return { accounts: effectiveAccounts, loading, error };
}