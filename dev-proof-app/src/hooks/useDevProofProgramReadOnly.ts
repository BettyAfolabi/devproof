"use client";

import { useMemo } from "react";
import { useConnection } from "@solana/wallet-adapter-react";
import { Program, AnchorProvider } from "@anchor-lang/core";
import { PublicKey } from "@solana/web3.js";
import idl from "@/idl/dev_proof.json";
import type { DevProof } from "@/idl/dev_proof";

const readOnlyWallet = {
  publicKey: PublicKey.default,
  signTransaction: async () => {
    throw new Error("Read-only provider cannot sign transactions");
  },
  signAllTransactions: async () => {
    throw new Error("Read-only provider cannot sign transactions");
  },
};

export function useDevProofProgramReadOnly() {
  const { connection } = useConnection();

  const provider = useMemo(() => {
    return new AnchorProvider(connection, readOnlyWallet, {});
  }, [connection]);

  const program = useMemo(() => {
    return new Program<DevProof>(idl as DevProof, provider);
  }, [provider]);

  return { program, provider };
}