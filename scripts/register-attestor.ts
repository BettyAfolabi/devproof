import * as dotenv from "dotenv";
dotenv.config();
import * as path from "path";
import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import { AnchorProvider, Program, Wallet } from "@anchor-lang/core";
import * as fs from "fs";
import idl from "../target/idl/dev_proof.json";

const HELIUS_URL = process.env.HELIUS_DEVNET_URL;

if (!HELIUS_URL) {
  throw new Error("Missing HELIUS_DEVNET_URL in .env");
}

const keypairPath = `${process.env.HOME}/.config/solana/id.json`;
const secretKey = Uint8Array.from(JSON.parse(fs.readFileSync(keypairPath, "utf-8")));
const adminKeypair = Keypair.fromSecretKey(secretKey);

console.log("Admin wallet:", adminKeypair.publicKey.toBase58());

const connection = new Connection(HELIUS_URL, "confirmed");
const wallet = new Wallet(adminKeypair);
const provider = new AnchorProvider(connection, wallet, { commitment: "confirmed" });

const program = new Program(idl as any, provider);

console.log("Program ID:", program.programId.toBase58());

async function main() {
  const attestorWallet = Keypair.generate();
  console.log("New attestor wallet:", attestorWallet.publicKey.toBase58());

  const keypairDir = path.join(__dirname, "..", "attestor-keypairs");
  if (!fs.existsSync(keypairDir)) {
    fs.mkdirSync(keypairDir);
  }
  const keypairPath = path.join(keypairDir, `${attestorWallet.publicKey.toBase58()}.json`);
  fs.writeFileSync(keypairPath, JSON.stringify(Array.from(attestorWallet.secretKey)));
  console.log("Attestor keypair saved to:", keypairPath);

  const [attestorPda] = PublicKey.findProgramAddressSync(
    [Buffer.from("attestor"), attestorWallet.publicKey.toBuffer()],
    program.programId
  );

  console.log("Derived attestor PDA:", attestorPda.toBase58());

  const tx = await program.methods
    .registerAttestor(attestorWallet.publicKey)
    .accounts({
      admin: adminKeypair.publicKey,
      attestorAccount: attestorPda,
      systemProgram: PublicKey.default,
    })
    .rpc();

  console.log("Transaction signature:", tx);

  const account = await (program.account as any).attestorAccount.fetch(attestorPda);
  console.log("Attestor account data:", {
    authority: account.authority.toBase58(),
    isActive: account.isActive,
    bump: account.bump,
  });
}

main();