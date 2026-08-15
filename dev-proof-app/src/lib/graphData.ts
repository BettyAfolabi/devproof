import { tierName } from "@/lib/tierName";
import type { ProgressAccountData } from "@/hooks/useProgressAccounts";

export interface TierNode {
  id: string;
  tier: number;
  label: string;
  unlocked: boolean;
  account: ProgressAccountData | null;
}

export interface TierLink {
  source: string;
  target: string;
}

export interface TierGraph {
  nodes: TierNode[];
  links: TierLink[];
}

const TIER_COUNT = 4;

export function buildTierGraph(accounts: ProgressAccountData[]): TierGraph {
  const byTier = new Map(accounts.map((a) => [a.tier, a]));

  const nodes: TierNode[] = Array.from({ length: TIER_COUNT }, (_, i) => {
    const tier = i + 1;
    const account = byTier.get(tier) ?? null;
    return {
      id: `tier-${tier}`,
      tier,
      label: tierName(tier),
      unlocked: account !== null,
      account,
    };
  });

  const links: TierLink[] = Array.from({ length: TIER_COUNT - 1 }, (_, i) => ({
    source: `tier-${i + 1}`,
    target: `tier-${i + 2}`,
  }));

  return { nodes, links };
}