"use client";

import { CredentialGraph } from "@/components/CredentialGraph";
import { buildTierGraph } from "@/lib/graphData";
import { PublicKey } from "@solana/web3.js";
import type { ProgressAccountData } from "@/hooks/useProgressAccounts";

const DEMO_WALLET = new PublicKey("BMGoBT2x6x3ye7dwJpbWjWt1aQxGzWqNCHDWvDeogsbL");
const DEMO_MINT_T1 = new PublicKey("7L6MVAcEDATa38PnTzSmhJKJUiEtPiRbfw7BiaommmPU");
const DEMO_MINT_T2 = new PublicKey("EHAj6mun7mEjSkHHmgo9RqNd31MMgUCcpme82eRWXQgj");
const DEMO_ATTESTOR = new PublicKey("EBwXTKH76epiDh6oUPW7dFYoDUhv6UePTWxRMu1R5fFg");

const demoAccounts: ProgressAccountData[] = [
  {
    publicKey: DEMO_MINT_T1,
    wallet: DEMO_WALLET,
    tier: 1,
    mint: DEMO_MINT_T1,
    attestor: DEMO_ATTESTOR,
    mintedAt: Math.floor(Date.now() / 1000) - 86400 * 30,
    bump: 255,
  },
  {
    publicKey: DEMO_MINT_T2,
    wallet: DEMO_WALLET,
    tier: 2,
    mint: DEMO_MINT_T2,
    attestor: DEMO_ATTESTOR,
    mintedAt: Math.floor(Date.now() / 1000) - 86400 * 5,
    bump: 255,
  },
];

export function HeroCredentialDemo() {
  return <CredentialGraph graph={buildTierGraph(demoAccounts)} />;
}