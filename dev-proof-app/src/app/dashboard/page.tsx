"use client";

import dynamic from "next/dynamic";
import { useWallet } from "@solana/wallet-adapter-react";
import { useProgressAccounts } from "@/hooks/useProgressAccounts";
import { CredentialGraph } from "@/components/CredentialGraph";
import { buildTierGraph, TierNode } from "@/lib/graphData";
import { CredentialDetailPanel } from "@/components/CredentialDetails";
import { useState } from "react";
import { StatusMessage } from "@/components/StatusMessage";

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
        <StatusMessage>Connect a wallet to see your credentials.</StatusMessage>
      )}

      {connected && loading && (
        <StatusMessage>Loading credentials…</StatusMessage>
      )}

      {connected && error && (
        <StatusMessage variant="error">{error}</StatusMessage>
      )}

      {connected && !loading && !error && accounts.length === 0 && (
        <StatusMessage>No credentials found for this wallet yet.</StatusMessage>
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