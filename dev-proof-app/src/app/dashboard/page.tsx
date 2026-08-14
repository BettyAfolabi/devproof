"use client";

import dynamic from "next/dynamic";
import { useWallet } from "@solana/wallet-adapter-react";
import { useProgressAccounts } from "@/hooks/useProgressAccounts";
import { tierName } from "@/lib/tierName";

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
        <ul className="flex w-full max-w-md flex-col gap-3">
          {accounts.map((a) => (
            <li
              key={a.publicKey.toBase58()}
              className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4"
            >
              <p className="font-semibold text-black dark:text-zinc-50">
                Tier {a.tier} — {tierName(a.tier)}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 break-all">
                Mint: {a.mint.toBase58()}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Minted: {new Date(a.mintedAt * 1000).toLocaleDateString()}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}