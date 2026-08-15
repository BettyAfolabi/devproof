import * as dotenv from "dotenv";
dotenv.config();
import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import { AnchorProvider, Program, Wallet } from "@anchor-lang/core";
import * as fs from "fs";
import * as path from "path";
import { getAssociatedTokenAddressSync, TOKEN_2022_PROGRAM_ID, ASSOCIATED_TOKEN_PROGRAM_ID } from "@solana/spl-token";
import idl from "../target/idl/dev_proof.json";

const HELIUS_URL = process.env.HELIUS_DEVNET_URL;

if (!HELIUS_URL) {
  throw new Error("Missing HELIUS_DEVNET_URL in .env");
}

// Which attestor to sign with, and who's receiving the credential 
const attestorPubkeyArg = process.argv[2];
const recipientWalletArg = process.argv[3];

if (!attestorPubkeyArg || !recipientWalletArg) {
  throw new Error("Usage: ts-node scripts/mint-credential.ts <attestor_pubkey> <recipient_wallet>");
}

const keypairPath = path.join(__dirname, "..", "attestor-keypairs", `${attestorPubkeyArg}.json`);
const secretKey = Uint8Array.from(JSON.parse(fs.readFileSync(keypairPath, "utf-8")));
const attestorKeypair = Keypair.fromSecretKey(secretKey);

const recipientWallet = new PublicKey(recipientWalletArg);

console.log("Attestor wallet:", attestorKeypair.publicKey.toBase58());
console.log("Recipient wallet:", recipientWallet.toBase58());

const connection = new Connection(HELIUS_URL, "confirmed");
const wallet = new Wallet(attestorKeypair);
const provider = new AnchorProvider(connection, wallet, { commitment: "confirmed" });

const program = new Program(idl as any, provider);

console.log("Program ID:", program.programId.toBase58());

const tierArg = process.argv[4];

if (!tierArg) {
  throw new Error("Usage: ts-node scripts/mint-credential.ts <attestor_pubkey> <recipient_wallet> <tier>");
}

const TIER = parseInt(tierArg, 10);

const [attestorPda] = PublicKey.findProgramAddressSync(
  [Buffer.from("attestor"), attestorKeypair.publicKey.toBuffer()],
  program.programId
);

const [progressPda] = PublicKey.findProgramAddressSync(
  [Buffer.from("progress"), recipientWallet.toBuffer(), Buffer.from([TIER])],
  program.programId
);

const [mintAuthorityPda] = PublicKey.findProgramAddressSync(
  [Buffer.from("mint_authority")],
  program.programId
);

const [mintPda] = PublicKey.findProgramAddressSync(
  [Buffer.from("credential_mint"), recipientWallet.toBuffer(), Buffer.from([TIER])],
  program.programId
);

const recipientTokenAccount = getAssociatedTokenAddressSync(
  mintPda,
  recipientWallet,
  false, // allowOwnerOffCurve
  TOKEN_2022_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID
);

console.log("Attestor PDA:", attestorPda.toBase58());
console.log("Progress PDA:", progressPda.toBase58());
console.log("Mint (PDA):", mintPda.toBase58());
console.log("Mint authority PDA:", mintAuthorityPda.toBase58());
console.log("Recipient token account:", recipientTokenAccount.toBase58());

const prerequisiteProgressAccount =
  TIER > 1
    ? PublicKey.findProgramAddressSync(
        [Buffer.from("progress"), recipientWallet.toBuffer(), Buffer.from([TIER - 1])],
        program.programId
      )[0]
    : program.programId;

async function main() {
  const tx = await program.methods
    .mintCredential(TIER, recipientWallet)
    .accounts({
      attestor: attestorKeypair.publicKey,
      attestorAccount: attestorPda,
      progressAccount: progressPda,
      mintAuthority: mintAuthorityPda,
      prerequisiteProgressAccount,
      mint: mintPda,
      recipientTokenAccount: recipientTokenAccount,
      recipientWalletAccount: recipientWallet,
      tokenProgram: TOKEN_2022_PROGRAM_ID,
      associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
      systemProgram: PublicKey.default,
    })
    .rpc();

  console.log("Transaction signature:", tx);

  const account = await (program.account as any).progressAccount.fetch(progressPda);
  console.log("Progress account data:", {
    wallet: account.wallet.toBase58(),
    tier: account.tier,
    mint: account.mint.toBase58(),
    attestor: account.attestor.toBase58(),
    mintedAt: account.mintedAt.toString(),
    bump: account.bump,
  });
}

main();