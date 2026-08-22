use {
    anchor_lang::{solana_program::instruction::Instruction, InstructionData, ToAccountMetas},
    litesvm::LiteSVM,
    solana_message::{Message, VersionedMessage},
    solana_signer::Signer,
    solana_keypair::Keypair,
    solana_transaction::versioned::VersionedTransaction,
    std::fs,
};
use anchor_spl::token_2022::ID as TOKEN_2022_PROGRAM_ID;

fn load_admin_keypair() -> Keypair {
    let home = std::env::var("HOME").expect("HOME not set");
    let path = format!("{}/.config/solana/id.json", home);
    let bytes: Vec<u8> = serde_json::from_str(&fs::read_to_string(path).expect("read id.json"))
        .expect("parse id.json");
    let seed: [u8; 32] = bytes[..32].try_into().expect("first 32 bytes as seed");
    Keypair::new_from_array(seed)
}

#[test]
fn test_credential_flow() {
    let program_id = dev_proof::id();
    let mut svm = LiteSVM::new().with_default_programs();
    for id in <anchor_spl::token_interface::TokenInterface as anchor_lang::Ids>::ids() {
        println!("TokenInterface accepts: {}", id);
    }
    let bytes = include_bytes!("../../../target/deploy/dev_proof.so");
    svm.add_program(program_id, bytes).unwrap();

    let admin = load_admin_keypair();
    svm.airdrop(&admin.pubkey(), 1_000_000_000).unwrap();

    let attestor_wallet = Keypair::new();
    svm.airdrop(&attestor_wallet.pubkey(), 1_000_000_000).unwrap();

    let (attestor_pda, _bump) = anchor_lang::solana_program::pubkey::Pubkey::find_program_address(
        &[b"attestor", attestor_wallet.pubkey().as_ref()],
        &program_id,
    );

    let register_ix = Instruction::new_with_bytes(
        program_id,
        &dev_proof::instruction::RegisterAttestor {
            attestor_wallet: attestor_wallet.pubkey(),
        }
        .data(),
        dev_proof::accounts::RegisterAttestor {
            admin: admin.pubkey(),
            attestor_account: attestor_pda,
            system_program: anchor_lang::solana_program::system_program::ID,
        }
        .to_account_metas(None),
    );

    let blockhash = svm.latest_blockhash();
    let msg = Message::new_with_blockhash(&[register_ix], Some(&admin.pubkey()), &blockhash);
    let tx = VersionedTransaction::try_new(VersionedMessage::Legacy(msg), &[admin]).unwrap();
    let res = svm.send_transaction(tx);
    assert!(res.is_ok(), "register_attestor failed: {:?}", res.err());

    let recipient_wallet = Keypair::new();
    svm.airdrop(&recipient_wallet.pubkey(), 1_000_000_000).unwrap();

    let (progress_pda_t1, _) = anchor_lang::solana_program::pubkey::Pubkey::find_program_address(
        &[b"progress", recipient_wallet.pubkey().as_ref(), &[1u8]],
        &program_id,
    );
    let (mint_authority_pda, _) = anchor_lang::solana_program::pubkey::Pubkey::find_program_address(
        &[b"mint_authority"],
        &program_id,
    );
    let (mint_pda_t1, _) = anchor_lang::solana_program::pubkey::Pubkey::find_program_address(
        &[b"credential_mint", recipient_wallet.pubkey().as_ref(), &[1u8]],
        &program_id,
    );
    let recipient_ata_t1 = anchor_spl::associated_token::get_associated_token_address_with_program_id(
        &recipient_wallet.pubkey(),
        &mint_pda_t1,
        &TOKEN_2022_PROGRAM_ID,
    );

    let mint_t1_ix = Instruction::new_with_bytes(
        program_id,
        &dev_proof::instruction::MintCredential {
            tier: 1,
            recipient_wallet: recipient_wallet.pubkey(),
        }
        .data(),
        dev_proof::accounts::MintCredential {
            attestor: attestor_wallet.pubkey(),
            attestor_account: attestor_pda,
            progress_account: progress_pda_t1,
            mint_authority: mint_authority_pda,
            prerequisite_progress_account: None,
            mint: mint_pda_t1,
            recipient_token_account: recipient_ata_t1,
            recipient_wallet_account: recipient_wallet.pubkey(),
            token_program: TOKEN_2022_PROGRAM_ID,
            associated_token_program: anchor_spl::associated_token::ID,
            system_program: anchor_lang::solana_program::system_program::ID,
        }
        .to_account_metas(None),
    );


    let blockhash = svm.latest_blockhash();
    let msg = Message::new_with_blockhash(&[mint_t1_ix], Some(&attestor_wallet.pubkey()), &blockhash);
    let tx = VersionedTransaction::try_new(VersionedMessage::Legacy(msg), &[&attestor_wallet]).unwrap();
    let res = svm.send_transaction(tx);
    assert!(res.is_ok(), "mint_credential (tier 1) failed: {:?}", res.err());

    
    // --- Tier 2 blocked without Tier 1 ---
    let recipient_no_tier1 = Keypair::new();
    svm.airdrop(&recipient_no_tier1.pubkey(), 1_000_000_000).unwrap();

    let (missing_prereq_pda, _) = anchor_lang::solana_program::pubkey::Pubkey::find_program_address(
        &[b"progress", recipient_no_tier1.pubkey().as_ref(), &[1u8]],
        &program_id,
    );
    let (progress_pda_t2_blocked, _) = anchor_lang::solana_program::pubkey::Pubkey::find_program_address(
        &[b"progress", recipient_no_tier1.pubkey().as_ref(), &[2u8]],
        &program_id,
    );
    let (mint_pda_t2_blocked, _) = anchor_lang::solana_program::pubkey::Pubkey::find_program_address(
        &[b"credential_mint", recipient_no_tier1.pubkey().as_ref(), &[2u8]],
        &program_id,
    );
    let recipient_ata_t2_blocked = anchor_spl::associated_token::get_associated_token_address_with_program_id(
        &recipient_no_tier1.pubkey(),
        &mint_pda_t2_blocked,
        &TOKEN_2022_PROGRAM_ID,
    );

    let mint_t2_blocked_ix = Instruction::new_with_bytes(
        program_id,
        &dev_proof::instruction::MintCredential {
            tier: 2,
            recipient_wallet: recipient_no_tier1.pubkey(),
        }
        .data(),
        dev_proof::accounts::MintCredential {
            attestor: attestor_wallet.pubkey(),
            attestor_account: attestor_pda,
            progress_account: progress_pda_t2_blocked,
            mint_authority: mint_authority_pda,
            prerequisite_progress_account: Some(missing_prereq_pda),
            mint: mint_pda_t2_blocked,
            recipient_token_account: recipient_ata_t2_blocked,
            recipient_wallet_account: recipient_no_tier1.pubkey(),
            token_program: TOKEN_2022_PROGRAM_ID,
            associated_token_program: anchor_spl::associated_token::ID,
            system_program: anchor_lang::solana_program::system_program::ID,
        }
        .to_account_metas(None),
    );

    let blockhash = svm.latest_blockhash();
    let msg = Message::new_with_blockhash(&[mint_t2_blocked_ix], Some(&attestor_wallet.pubkey()), &blockhash);
    let tx = VersionedTransaction::try_new(VersionedMessage::Legacy(msg), &[&attestor_wallet]).unwrap();
    let res = svm.send_transaction(tx);
    assert!(res.is_err(), "mint_credential (tier 2) should have been blocked without tier 1, but succeeded");

    // --- Tier 2 succeeds once Tier 1 exists ---
    let (progress_pda_t2, _) = anchor_lang::solana_program::pubkey::Pubkey::find_program_address(
        &[b"progress", recipient_wallet.pubkey().as_ref(), &[2u8]],
        &program_id,
    );
    let (mint_pda_t2, _) = anchor_lang::solana_program::pubkey::Pubkey::find_program_address(
        &[b"credential_mint", recipient_wallet.pubkey().as_ref(), &[2u8]],
        &program_id,
    );
    let recipient_ata_t2 = anchor_spl::associated_token::get_associated_token_address_with_program_id(
        &recipient_wallet.pubkey(),
        &mint_pda_t2,
        &TOKEN_2022_PROGRAM_ID,
    );

    let mint_t2_ix = Instruction::new_with_bytes(
        program_id,
        &dev_proof::instruction::MintCredential {
            tier: 2,
            recipient_wallet: recipient_wallet.pubkey(),
        }
        .data(),
        dev_proof::accounts::MintCredential {
            attestor: attestor_wallet.pubkey(),
            attestor_account: attestor_pda,
            progress_account: progress_pda_t2,
            mint_authority: mint_authority_pda,
            prerequisite_progress_account: Some(progress_pda_t1),
            mint: mint_pda_t2,
            recipient_token_account: recipient_ata_t2,
            recipient_wallet_account: recipient_wallet.pubkey(),
            token_program: TOKEN_2022_PROGRAM_ID,
            associated_token_program: anchor_spl::associated_token::ID,
            system_program: anchor_lang::solana_program::system_program::ID,
        }
        .to_account_metas(None),
    );

    let blockhash = svm.latest_blockhash();
    let msg = Message::new_with_blockhash(&[mint_t2_ix], Some(&attestor_wallet.pubkey()), &blockhash);
    let tx = VersionedTransaction::try_new(VersionedMessage::Legacy(msg), &[&attestor_wallet]).unwrap();
    let res = svm.send_transaction(tx);
    assert!(res.is_ok(), "mint_credential (tier 2, with tier 1 prerequisite) failed: {:?}", res.err());

    // --- Revoke Tier 1 ---
    let revoke_t1_ix = Instruction::new_with_bytes(
        program_id,
        &dev_proof::instruction::RevokeCredential {
            tier: 1,
            recipient_wallet: recipient_wallet.pubkey(),
        }
        .data(),
        dev_proof::accounts::RevokeCredential {
            attestor: attestor_wallet.pubkey(),
            attestor_account: attestor_pda,
            progress_account: progress_pda_t1,
            mint_authority: mint_authority_pda,
            mint: mint_pda_t1,
            recipient_token_account: recipient_ata_t1,
            token_program: TOKEN_2022_PROGRAM_ID,
        }
        .to_account_metas(None),
    );

    let blockhash = svm.latest_blockhash();
    let msg = Message::new_with_blockhash(&[revoke_t1_ix], Some(&attestor_wallet.pubkey()), &blockhash);
    let tx = VersionedTransaction::try_new(VersionedMessage::Legacy(msg), &[&attestor_wallet]).unwrap();
    let res = svm.send_transaction(tx);
    assert!(res.is_ok(), "revoke_credential (tier 1) failed: {:?}", res.err());

    let closed_account = svm.get_account(&progress_pda_t1);
    assert!(
        closed_account.is_none() || closed_account.unwrap().lamports == 0,
        "progress_account for tier 1 should be closed after revoke"
    );
}