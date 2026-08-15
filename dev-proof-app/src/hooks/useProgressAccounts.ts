"use client";

import { useEffect, useState } from "react";
import { PublicKey } from "@solana/web3.js";
import { useDevProofProgram } from "./useDevProofProgram";

export interface ProgressAccountData {
  publicKey: PublicKey;
  wallet: PublicKey;
  tier: number;
  mint: PublicKey;
  attestor: PublicKey;
  mintedAt: number;
  bump: number;
}

export function useProgressAccounts(wallet: PublicKey | null) {
  const { program } = useDevProofProgram();
  const [accounts, setAccounts] = useState<ProgressAccountData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!program || !wallet) {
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
        console.error("Failed to fetch ProgressAccounts:", err);
        setError(err instanceof Error ? err.message : "Failed to fetch credentials");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [program, wallet]);

  useEffect(() => {
    if (!program || !wallet) {
      return;
    }

    const connection = program.provider.connection;

    const subscriptionId = connection.onProgramAccountChange(
      program.programId,
      (keyedAccountInfo) => {
        const decoded = program.coder.accounts.decode<{
          wallet: PublicKey;
          tier: number;
          mint: PublicKey;
          attestor: PublicKey;
          mintedAt: { toNumber: () => number };
          bump: number;
        }>("progressAccount", keyedAccountInfo.accountInfo.data);

        if (decoded.wallet.toBase58() !== wallet.toBase58()) return;

        setAccounts((prev) => {
          const next = prev.filter(
            (a) => !a.publicKey.equals(keyedAccountInfo.accountId)
          );
          next.push({
            publicKey: keyedAccountInfo.accountId,
            wallet: decoded.wallet,
            tier: decoded.tier,
            mint: decoded.mint,
            attestor: decoded.attestor,
            mintedAt: decoded.mintedAt.toNumber(),
            bump: decoded.bump,
          });
          return next;
        });
      },
      "confirmed",
      [
        {
          memcmp: {
            offset: 8,
            bytes: wallet.toBase58(),
          },
        },
      ]
    );

    return () => {
      connection.removeProgramAccountChangeListener(subscriptionId);
    };
  }, [program, wallet]);

  const effectiveAccounts = program && wallet ? accounts : [];

  return { accounts: effectiveAccounts, loading, error };
}