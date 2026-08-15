"use client";

import { tierName } from "@/lib/tierName";
import type { TierNode } from "@/lib/graphData";

export function CredentialDetailPanel({
  node,
  onClose,
}: {
  node: TierNode | null;
  onClose: () => void;
}) {
  if (!node) {
    return (
      <div className="w-full max-w-xs rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Click a tier node to see details.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xs rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
      <div className="flex items-start justify-between">
        <p className="font-semibold text-black dark:text-zinc-50">
          Tier {node.tier} — {tierName(node.tier)}
        </p>
        <button
          onClick={onClose}
          className="text-xs text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
        >
          ✕
        </button>
      </div>

      {node.account ? (
        <div className="mt-3 flex flex-col gap-2">
          <p className="text-xs text-zinc-500 dark:text-zinc-400 break-all">
            Mint: {node.account.mint.toBase58()}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 break-all">
            Attestor: {node.account.attestor.toBase58()}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Minted: {new Date(node.account.mintedAt * 1000).toLocaleDateString()}
          </p>
        </div>
      ) : (
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
          Locked — not yet earned.
        </p>
      )}
    </div>
  );
}