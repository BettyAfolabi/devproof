"use client";

import dynamic from "next/dynamic";
import { useWallet } from "@solana/wallet-adapter-react";
import { useProgressAccounts } from "@/hooks/useProgressAccounts";
import { CredentialGraph } from "@/components/CredentialGraph";
import { buildTierGraph, TierNode } from "@/lib/graphData";
import { CredentialDetailPanel } from "@/components/CredentialDetails";
import { useState } from "react";

const WalletMultiButton = dynamic(
  () =>
    import("@solana/wallet-adapter-react-ui").then(
      (mod) => mod.WalletMultiButton
    ),
  { ssr: false }
);

export default function DashboardPage() {
  const { publicKey, connected } = useWallet();
  const { accounts, loading, error } = useProgressAccounts(publicKey);
  const [selectedNode, setSelectedNode] = useState<TierNode | null>(null);

  return (
    <div className="flex flex-col flex-1 items-center gap-8 px-6 py-16 bg-zinc-50 dark:bg-black">
      <WalletMultiButton />

      {!connected && (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Connect a wallet to see your credentials.
        </p>
      )}

      {connected && loading && (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Loading credentials…
        </p>
      )}

      {connected && error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      {connected && !loading && !error && accounts.length === 0 && (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          No credentials found for this wallet yet.
        </p>
      )}

      {connected && accounts.length > 0 && (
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