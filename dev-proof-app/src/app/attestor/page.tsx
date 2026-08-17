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

export default function AttestorPage() {
  const wallet = useAnchorWallet();

  const isAttestor = wallet?.publicKey.toBase58() === ATTESTOR_PUBKEY;
  const [recipientWallet, setRecipientWallet] = useState("");
  const [tier, setTier] = useState(1);
  
  const { program } = useDevProofProgram();

  const [mintResult, setMintResult] = useState<{ status: "success"; tx: string } | { status: "error"; reason: MintFailureReason } | null>(null);

  async function handleMint() {
    if (!program || !wallet) return;
    console.log("Program ID:", program.programId.toBase58());

    let recipientPubkey: PublicKey;
    try {
      recipientPubkey = new PublicKey(recipientWallet);
    } catch (err) {
      console.error("Mint failed:", err);
      setMintResult({ status: "error", reason: classifyMintError(err) });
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
      setMintResult({ status: "success", tx });
    } catch (err) {
      console.error("Mint failed:", err);
      setMintResult({ status: "error", reason: classifyMintError(err) });
    }
  }

  return (
    <div>
      <h1>Attestor Dashboard</h1>
      <WalletMultiButton />

      {!wallet && <p>Connect the attestor wallet to continue.</p>}

      {wallet && isAttestor && (
        <div>
            <p>Attestor connected.</p>
            <p style={{ fontSize: "0.9em", opacity: 0.75, marginTop: "0.5em" }}>
              In production, Tier 1–2 attestation runs automatically via a GitHub Action
              on PR merge — this manual dashboard is used for the demo and for tiers
              3–4, which require human judgment.
            </p>

            <label>
            Contributor wallet:
            <input
                type="text"
                value={recipientWallet}
                onChange={(e) => setRecipientWallet(e.target.value)}
                placeholder="Recipient's base58 wallet address"
            />
            </label>

            <label>
            Tier:
           <label>
            Tier:
            <select
                value={tier}
                onChange={(e) => setTier(Number(e.target.value))}
            >
                {[1, 2, 3, 4].map((t) => (
                <option key={t} value={t}>
                    {t} — {tierName(t)}
                </option>
                ))}
            </select>
            </label>

            <button disabled={!recipientWallet} onClick={handleMint}>
            Mint {tierName(tier)} to {recipientWallet || "..."}
            </button>
            {mintResult?.status === "success" && (
              <p>✅ Minted! Tx: {mintResult.tx}</p>
            )}
            {mintResult?.status === "error" && mintResult.reason.kind === "already_minted" && (
              <p>⚠️ This wallet already holds Tier {tier}.</p>
            )}
            {mintResult?.status === "error" && mintResult.reason.kind === "missing_prerequisite" && (
              <p>🔒 Blocked — recipient is missing the Tier {tier - 1} prerequisite credential.</p>
            )}
            {mintResult?.status === "error" && mintResult.reason.kind === "unknown" && (
              <p>❌ Mint failed: {mintResult.reason.raw}</p>
            )}
            </label>
        </div>
      )}

      {wallet && isAttestor && (
        <p>Attestor connected. (Mint form goes here next.)</p>
      )}
    </div>
  );
}