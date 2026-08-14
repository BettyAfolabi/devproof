"use client";

import { useMemo } from "react";
import { useConnection, useAnchorWallet } from "@solana/wallet-adapter-react";
import { Program, AnchorProvider } from "@anchor-lang/core";
import idl from "@/idl/dev_proof.json";
import type { DevProof } from "@/idl/dev_proof";

export function useDevProofProgram() {
  const { connection } = useConnection();
  const wallet = useAnchorWallet();

  const provider = useMemo(() => {
    if (!wallet) return null;
    return new AnchorProvider(connection, wallet, {});
  }, [connection, wallet]);

  const program = useMemo(() => {
    if (!provider) return null;
    return new Program<DevProof>(idl as DevProof, { connection: provider.connection });
  }, [provider]);

  return { program, provider };
}