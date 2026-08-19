"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { PublicKey } from "@solana/web3.js";
import { useProgressAccountsReadOnly } from "@/hooks/useProgressAccountsReadOnly";
import { CredentialGraph } from "@/components/CredentialGraph";
import { buildTierGraph, TierNode } from "@/lib/graphData";
import { CredentialDetailPanel } from "@/components/CredentialDetails";

export default function VerifyPage() {
  const params = useParams<{ wallet: string }>();
  const [selectedNode, setSelectedNode] = useState<TierNode | null>(null);

  const walletKey = useMemo(() => {
    try {
      return new PublicKey(params.wallet);
    } catch {
      return null;
    }
  }, [params.wallet]);

  const { accounts, loading, error } = useProgressAccountsReadOnly(walletKey);

  return (
    <div className="flex flex-col flex-1 items-center gap-8 px-6 py-16 bg-zinc-50 dark:bg-black">
      <div className="text-center">
        <h1 className="text-lg font-medium text-zinc-900 dark:text-zinc-100">
          Verified Contributor Credentials
        </h1>
        <p className="mt-1 break-all text-xs text-zinc-500 dark:text-zinc-500">
          {params.wallet}
        </p>
      </div>

      {!walletKey && (
        <p className="text-sm text-red-600 dark:text-red-400">
          Invalid wallet address.
        </p>
      )}

      {walletKey && loading && (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Loading credentials…
        </p>
      )}

      {walletKey && error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      {walletKey && !loading && !error && accounts.length === 0 && (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          No credentials found for this wallet.
        </p>
      )}

      {walletKey && accounts.length > 0 && (
        <div className="flex w-full max-w-4xl flex-col items-center gap-6 md:flex-row md:items-start md:justify-center">
          <CredentialGraph
            graph={buildTierGraph(accounts)}
            onNodeClick={setSelectedNode}
          />
          <CredentialDetailPanel
            node={selectedNode}
            onClose={() => setSelectedNode(null)}
          />
        </div>
      )}
    </div>
  );
}