"use client";
import { useState } from "react";
import { useAnchorWallet } from "@solana/wallet-adapter-react";
import dynamic from "next/dynamic";
import { tierName } from "@/lib/tierName";
import { useDevProofProgram } from "@/hooks/useDevProofProgram";
import { PublicKey } from "@solana/web3.js";
import {
  getAssociatedTokenAddressSync,
  TOKEN_2022_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import { showResultToast } from "@/lib/toast";

const WalletMultiButton = dynamic(
  () =>
    import("@solana/wallet-adapter-react-ui").then(
      (mod) => mod.WalletMultiButton
    ),
  { ssr: false }
);

// TODO: move to a shared constants file if we end up needing it elsewhere
const ATTESTOR_PUBKEY = "EBwXTKH76epiDh6oUPW7dFYoDUhv6UePTWxRMu1R5fFg";

type MintFailureReason =
  | { kind: "already_minted" }
  | { kind: "missing_prerequisite" }
  | { kind: "unknown"; raw: string };

function classifyMintError(err: unknown): MintFailureReason {
  const message = String(err);

  if (message.includes("already in use")) {
    return { kind: "already_minted" };
  }

  if (
    message.includes("AccountNotInitialized") ||
    message.includes("Error Number: 3012")
  ) {
    return { kind: "missing_prerequisite" };
  }

  return { kind: "unknown", raw: message };
}


function mintErrorMessage(reason: MintFailureReason, tier: number): string {
  switch (reason.kind) {
    case "already_minted":
      return `⚠️ this wallet already holds tier ${tier}`;
    case "missing_prerequisite":
      return `🔒 blocked — missing tier ${tier - 1} prerequisite`;
    case "unknown":
      return `❌ ${reason.raw}`;
  }
}

export default function AttestorPage() {
  const wallet = useAnchorWallet();
  const isAttestor = wallet?.publicKey.toBase58() === ATTESTOR_PUBKEY;
  const [recipientWallet, setRecipientWallet] = useState("");
  const [tier, setTier] = useState(1);
  const { program } = useDevProofProgram();

  async function handleMint() {
    if (!program || !wallet) return;
    console.log("Program ID:", program.programId.toBase58());

    let recipientPubkey: PublicKey;
    try {
      recipientPubkey = new PublicKey(recipientWallet);
    } catch (err) {
      console.error("Mint failed:", err);
      showResultToast(mintErrorMessage(classifyMintError(err), tier), "error");
      return;
    }

    const [attestorPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("attestor"), wallet.publicKey.toBuffer()],
        program.programId
    );
    console.log("Attestor PDA:", attestorPda.toBase58());
    console.log("Recipient input:", recipientWallet, "-> Pubkey:", recipientPubkey.toBase58()); 

    const [progressPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("progress"), recipientPubkey.toBuffer(), Buffer.from([tier])],
        program.programId
    );
    console.log("Progress PDA for this mint:", progressPda.toBase58());

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [mintAuthorityPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("mint_authority")],
      program.programId
    );

    const [mintPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("credential_mint"), recipientPubkey.toBuffer(), Buffer.from([tier])],
        program.programId
    );

    const recipientTokenAccount = getAssociatedTokenAddressSync(
        mintPda,
        recipientPubkey,
        false,
        TOKEN_2022_PROGRAM_ID,
        ASSOCIATED_TOKEN_PROGRAM_ID
    );

    const prerequisiteProgressAccount =
    tier > 1
    ? PublicKey.findProgramAddressSync(
        [Buffer.from("progress"), recipientPubkey.toBuffer(), Buffer.from([tier - 1])],
        program.programId
        )[0]
    : program.programId;

    try {
      const tx = await program.methods
      .mintCredential(tier, recipientPubkey)
      .accounts({
      attestor: wallet.publicKey,
      progressAccount: progressPda,
      prerequisiteProgressAccount,
      mint: mintPda,
      recipientTokenAccount: recipientTokenAccount,
      recipientWalletAccount: recipientPubkey,
      tokenProgram: TOKEN_2022_PROGRAM_ID,
      })
      .rpc();

      console.log("Mint successful:", tx);
      showResultToast(`✅ minted — tx ${tx}`, "success");
    } catch (err) {
      console.error("Mint failed:", err);
      showResultToast(mintErrorMessage(classifyMintError(err), tier), "error");
    }
  }

  async function handleRevoke() {
    if (!program || !wallet) return;

    let recipientPubkey: PublicKey;
    try {
      recipientPubkey = new PublicKey(recipientWallet);
    } catch (err) {
      showResultToast(`❌ ${String(err)}`, "error");
      return;
    }

    const [progressPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("progress"), recipientPubkey.toBuffer(), Buffer.from([tier])],
      program.programId
    );

    const [mintPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("credential_mint"), recipientPubkey.toBuffer(), Buffer.from([tier])],
      program.programId
    );

    const recipientTokenAccount = getAssociatedTokenAddressSync(
      mintPda,
      recipientPubkey,
      false,
      TOKEN_2022_PROGRAM_ID,
      ASSOCIATED_TOKEN_PROGRAM_ID
    );

    try {
      const tx = await program.methods
        .revokeCredential(tier, recipientPubkey)
        .accounts({
          attestor: wallet.publicKey,
          progressAccount: progressPda,
          mint: mintPda,
          recipientTokenAccount: recipientTokenAccount,
          tokenProgram: TOKEN_2022_PROGRAM_ID,
        })
        .rpc();

      console.log("Revoke successful:", tx);
      showResultToast(`✅ revoked — tx ${tx}`, "success");
    } catch (err) {
      console.error("Revoke failed:", err);
      showResultToast(`❌ ${String(err)}`, "error");
    }
  }

  return (
    <div className="flex flex-1 flex-col items-center gap-10 px-6 py-16">
      <div className="flex flex-col items-center gap-2 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-text-dim">
          Attestor console
        </p>
        <h1 className="text-2xl font-semibold text-text">
          Sign a credential mint
        </h1>
      </div>

      <WalletMultiButton />

      {!wallet && (
        <p className="text-sm text-text-dim">
          Connect the attestor wallet to continue.
        </p>
      )}

      {wallet && !isAttestor && (
        <p className="text-sm text-red-400">
          Connected wallet is not a registered attestor.
        </p>
      )}

      {wallet && isAttestor && (
        <div className="flex w-full max-w-md flex-col gap-6 rounded-lg border border-border bg-surface p-6">
          <div className="flex flex-col gap-1 border-b border-border pb-4 font-mono text-xs">
            <p className="text-text-dim">
              Signing as{" "}
              <span className="text-signal">{wallet.publicKey.toBase58()}</span>
            </p>
            <p className="text-text-dim border border-text-dim rounded-md p-2 my-2 leading-4.5">
              In production, Tier 1–2 attestation runs automatically via a
              GitHub Action on PR merge — this console is used for the demo
              and for tiers 3–4, which require human judgment.
            </p>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-xs text-text-dim">
              contributor_wallet
            </span>
            <input
              type="text"
              value={recipientWallet}
              onChange={(e) => setRecipientWallet(e.target.value)}
              placeholder="Recipient's base58 wallet address"
              className="rounded-md border border-border bg-bg px-3 py-2 font-mono text-sm text-text placeholder:text-text-dim focus:border-signal focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-xs text-text-dim">tier</span>
            <select
              value={tier}
              onChange={(e) => setTier(Number(e.target.value))}
              className="rounded-md border border-border bg-bg px-3 py-2 font-mono text-sm text-text focus:border-signal focus:outline-none"
            >
              {[1, 2, 3, 4].map((t) => (
                <option key={t} value={t}>
                  {t} — {tierName(t)}
                </option>
              ))}
            </select>
          </label>

          <button
            disabled={!recipientWallet}
            onClick={handleMint}
            className="rounded-md bg-signal px-4 py-2 text-sm font-medium text-bg hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Sign &amp; mint {tierName(tier)}
          </button>

          <button
            disabled={!recipientWallet}
            onClick={handleRevoke}
            className="w-full truncate rounded-md border border-red-400 px-4 py-2 text-sm font-medium text-red-400 hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Revoke tier {tier} from{" "}
            {recipientWallet
              ? `${recipientWallet.slice(0, 4)}…${recipientWallet.slice(-4)}`
              : "..."}
          </button>  
        </div>
      )}
    </div>
  );
}