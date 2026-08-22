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
      <div className="w-full max-w-xs rounded-lg border border-border bg-surface p-4">
        <p className="text-sm text-text-dim">Click a tier node to see details.</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xs rounded-lg border border-border bg-surface p-4">
      <div className="flex items-start justify-between">
        <p className="font-semibold text-text">
          Tier {node.tier} — {tierName(node.tier)}
        </p>
        <button
          onClick={onClose}
          className="text-xs text-text-dim hover:text-text"
        >
          ✕
        </button>
      </div>

      {node.account ? (
        <div className="mt-3 flex flex-col gap-2 font-mono text-xs text-text-dim">
          <p className="break-all">mint: {node.account.mint.toBase58()}</p>
          <p className="break-all">
            attestor: {node.account.attestor.toBase58()}
          </p>
          <p>
            minted: {new Date(node.account.mintedAt * 1000).toLocaleDateString()}
          </p>
        </div>
      ) : (
        <p className="mt-3 text-xs text-pending">Locked — not yet earned.</p>
      )}
    </div>
  );
}