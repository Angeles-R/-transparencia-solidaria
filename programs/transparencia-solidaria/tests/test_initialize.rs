use {
    anchor_lang::{
        prelude::Pubkey,
        solana_program::{instruction::Instruction, system_program},
        AccountDeserialize, InstructionData, ToAccountMetas,
    },
    litesvm::LiteSVM,
    solana_keypair::Keypair,
    solana_message::{Message, VersionedMessage},
    solana_signer::Signer,
    solana_transaction::versioned::VersionedTransaction,
};

#[test]
fn test_register_donation() {
    let program_id = transparencia_solidaria::id();
    let payer = Keypair::new();
    let donation_id: u64 = 1;
    let amount_centavos: u64 = 25000;
    let reference = "DONACION-PRUEBA-001".to_string();

    let donation_id_bytes = donation_id.to_le_bytes();

    let donation = Pubkey::find_program_address(
        &[
            b"donation",
            payer.pubkey().as_ref(),
            &donation_id_bytes,
        ],
        &program_id,
    )
    .0;

    let mut svm = LiteSVM::new();

    let bytes = include_bytes!(concat!(
        env!("CARGO_TARGET_TMPDIR"),
        "/../deploy/transparencia_solidaria.so"
    ));

    svm.add_program(program_id, bytes).unwrap();
    svm.airdrop(&payer.pubkey(), 1_000_000_000).unwrap();

    let instruction = Instruction::new_with_bytes(
        program_id,
        &transparencia_solidaria::instruction::RegisterDonation {
            donation_id,
            amount_centavos,
            reference: reference.clone(),
        }
        .data(),
        transparencia_solidaria::accounts::RegisterDonation {
            authority: payer.pubkey(),
            donation,
            system_program: system_program::ID,
        }
        .to_account_metas(None),
    );

    let blockhash = svm.latest_blockhash();
    let message = Message::new_with_blockhash(
        &[instruction],
        Some(&payer.pubkey()),
        &blockhash,
    );

    let transaction = VersionedTransaction::try_new(
        VersionedMessage::Legacy(message),
        &[&payer],
    )
    .unwrap();

    let result = svm.send_transaction(transaction);
    assert!(result.is_ok(), "La transacción de registro debe ejecutarse");

    let donation_account = svm.get_account(&donation).unwrap();
    let mut data: &[u8] = &donation_account.data;

    let record =
        transparencia_solidaria::state::DonationRecord::try_deserialize(&mut data).unwrap();

    assert_eq!(record.donation_id, donation_id);
    assert_eq!(record.amount_centavos, amount_centavos);
    assert_eq!(record.reference, reference);
    assert_eq!(record.authority, payer.pubkey());
    assert_eq!(record.created_at, 0);
}

#[test]
fn test_register_rejects_invalid_data() {
    let program_id = transparencia_solidaria::id();
    let payer = Keypair::new();
    let donation_id: u64 = 2;

    let donation_id_bytes = donation_id.to_le_bytes();
    let donation = Pubkey::find_program_address(
        &[b"donation", payer.pubkey().as_ref(), &donation_id_bytes],
        &program_id,
    )
    .0;

    let mut svm = LiteSVM::new();

    let bytes = include_bytes!(concat!(
        env!("CARGO_TARGET_TMPDIR"),
        "/../deploy/transparencia_solidaria.so"
    ));

    svm.add_program(program_id, bytes).unwrap();
    svm.airdrop(&payer.pubkey(), 1_000_000_000).unwrap();

    // PRUEBA 1: rechazar monto cero.
    let instruction_zero = Instruction::new_with_bytes(
        program_id,
        &transparencia_solidaria::instruction::RegisterDonation {
            donation_id,
            amount_centavos: 0,
            reference: "REFERENCIA-INVALIDA".to_string(),
        }
        .data(),
        transparencia_solidaria::accounts::RegisterDonation {
            authority: payer.pubkey(),
            donation,
            system_program: system_program::ID,
        }
        .to_account_metas(None),
    );

    let message = Message::new_with_blockhash(
        &[instruction_zero],
        Some(&payer.pubkey()),
        &svm.latest_blockhash(),
    );

    let transaction = VersionedTransaction::try_new(
        VersionedMessage::Legacy(message),
        &[&payer],
    )
    .unwrap();

    let result = svm.send_transaction(transaction);
    assert!(result.is_err(), "Debe rechazar un monto de cero");
    assert!(svm.get_account(&donation).is_none());

    // PRUEBA 2: rechazar referencia vacía.
    let instruction_empty = Instruction::new_with_bytes(
        program_id,
        &transparencia_solidaria::instruction::RegisterDonation {
            donation_id,
            amount_centavos: 10000,
            reference: "".to_string(),
        }
        .data(),
        transparencia_solidaria::accounts::RegisterDonation {
            authority: payer.pubkey(),
            donation,
            system_program: system_program::ID,
        }
        .to_account_metas(None),
    );

    let message = Message::new_with_blockhash(
        &[instruction_empty],
        Some(&payer.pubkey()),
        &svm.latest_blockhash(),
    );

    let transaction = VersionedTransaction::try_new(
        VersionedMessage::Legacy(message),
        &[&payer],
    )
    .unwrap();

    let result = svm.send_transaction(transaction);
    assert!(result.is_err(), "Debe rechazar una referencia vacía");
    assert!(svm.get_account(&donation).is_none());
}

#[test]
fn test_update_donation() {
    let program_id = transparencia_solidaria::id();
    let payer = Keypair::new();
    let donation_id: u64 = 3;
    let donation_id_bytes = donation_id.to_le_bytes();

    let donation = Pubkey::find_program_address(
        &[b"donation", payer.pubkey().as_ref(), &donation_id_bytes],
        &program_id,
    )
    .0;

    let mut svm = LiteSVM::new();

    let bytes = include_bytes!(concat!(
        env!("CARGO_TARGET_TMPDIR"),
        "/../deploy/transparencia_solidaria.so"
    ));

    svm.add_program(program_id, bytes).unwrap();
    svm.airdrop(&payer.pubkey(), 1_000_000_000).unwrap();

    // Primero registrar la donación.
    let register_instruction = Instruction::new_with_bytes(
        program_id,
        &transparencia_solidaria::instruction::RegisterDonation {
            donation_id,
            amount_centavos: 10000,
            reference: "DONACION-ORIGINAL".to_string(),
        }
        .data(),
        transparencia_solidaria::accounts::RegisterDonation {
            authority: payer.pubkey(),
            donation,
            system_program: system_program::ID,
        }
        .to_account_metas(None),
    );

    let register_message = Message::new_with_blockhash(
        &[register_instruction],
        Some(&payer.pubkey()),
        &svm.latest_blockhash(),
    );

    let register_transaction = VersionedTransaction::try_new(
        VersionedMessage::Legacy(register_message),
        &[&payer],
    )
    .unwrap();

    svm.send_transaction(register_transaction).unwrap();

    // Después actualizar monto y referencia.
    let update_instruction = Instruction::new_with_bytes(
        program_id,
        &transparencia_solidaria::instruction::UpdateDonation {
            amount_centavos: 25000,
            reference: "DONACION-ACTUALIZADA".to_string(),
        }
        .data(),
        transparencia_solidaria::accounts::UpdateDonation {
            donation,
            authority: payer.pubkey(),
        }
        .to_account_metas(None),
    );

    let update_message = Message::new_with_blockhash(
        &[update_instruction],
        Some(&payer.pubkey()),
        &svm.latest_blockhash(),
    );

    let update_transaction = VersionedTransaction::try_new(
        VersionedMessage::Legacy(update_message),
        &[&payer],
    )
    .unwrap();

    let result = svm.send_transaction(update_transaction);
    assert!(result.is_ok(), "La actualización debe ejecutarse");

    // Comprobar que los datos cambiaron.
    let account = svm.get_account(&donation).unwrap();
    let mut data: &[u8] = &account.data;

    let record =
        transparencia_solidaria::state::DonationRecord::try_deserialize(&mut data).unwrap();

    assert_eq!(record.donation_id, donation_id);
    assert_eq!(record.amount_centavos, 25000);
    assert_eq!(record.reference, "DONACION-ACTUALIZADA");
    assert_eq!(record.authority, payer.pubkey());
    assert!(record.is_active);
}

#[test]
fn test_cancel_donation() {
    let program_id = transparencia_solidaria::id();
    let payer = Keypair::new();
    let donation_id: u64 = 4;
    let donation_id_bytes = donation_id.to_le_bytes();

    let donation = Pubkey::find_program_address(
        &[b"donation", payer.pubkey().as_ref(), &donation_id_bytes],
        &program_id,
    )
    .0;

    let mut svm = LiteSVM::new();

    let bytes = include_bytes!(concat!(
        env!("CARGO_TARGET_TMPDIR"),
        "/../deploy/transparencia_solidaria.so"
    ));

    svm.add_program(program_id, bytes).unwrap();
    svm.airdrop(&payer.pubkey(), 1_000_000_000).unwrap();

    let register_instruction = Instruction::new_with_bytes(
        program_id,
        &transparencia_solidaria::instruction::RegisterDonation {
            donation_id,
            amount_centavos: 15000,
            reference: "DONACION-PARA-CANCELAR".to_string(),
        }
        .data(),
        transparencia_solidaria::accounts::RegisterDonation {
            authority: payer.pubkey(),
            donation,
            system_program: system_program::ID,
        }
        .to_account_metas(None),
    );

    let register_message = Message::new_with_blockhash(
        &[register_instruction],
        Some(&payer.pubkey()),
        &svm.latest_blockhash(),
    );

    let register_transaction = VersionedTransaction::try_new(
        VersionedMessage::Legacy(register_message),
        &[&payer],
    )
    .unwrap();

    svm.send_transaction(register_transaction).unwrap();

    let cancel_instruction = Instruction::new_with_bytes(
        program_id,
        &transparencia_solidaria::instruction::CancelDonation {}.data(),
        transparencia_solidaria::accounts::CancelDonation {
            donation,
            authority: payer.pubkey(),
        }
        .to_account_metas(None),
    );

    let cancel_message = Message::new_with_blockhash(
        &[cancel_instruction],
        Some(&payer.pubkey()),
        &svm.latest_blockhash(),
    );

    let cancel_transaction = VersionedTransaction::try_new(
        VersionedMessage::Legacy(cancel_message),
        &[&payer],
    )
    .unwrap();

    let result = svm.send_transaction(cancel_transaction);
    assert!(result.is_ok(), "La cancelación debe ejecutarse");

    let account = svm.get_account(&donation).unwrap();
    let mut data: &[u8] = &account.data;

    let record =
        transparencia_solidaria::state::DonationRecord::try_deserialize(&mut data).unwrap();

    assert_eq!(record.donation_id, donation_id);
    assert_eq!(record.amount_centavos, 15000);
    assert_eq!(record.reference, "DONACION-PARA-CANCELAR");
    assert!(!record.is_active);
}

#[test]
fn test_reject_update_from_unauthorized_wallet() {
    let program_id = transparencia_solidaria::id();
    let authority = Keypair::new();
    let attacker = Keypair::new();
    let donation_id: u64 = 5;
    let donation_id_bytes = donation_id.to_le_bytes();

    let donation = Pubkey::find_program_address(
        &[b"donation", authority.pubkey().as_ref(), &donation_id_bytes],
        &program_id,
    )
    .0;

    let mut svm = LiteSVM::new();

    let bytes = include_bytes!(concat!(
        env!("CARGO_TARGET_TMPDIR"),
        "/../deploy/transparencia_solidaria.so"
    ));

    svm.add_program(program_id, bytes).unwrap();
    svm.airdrop(&authority.pubkey(), 1_000_000_000).unwrap();
    svm.airdrop(&attacker.pubkey(), 1_000_000_000).unwrap();

    // La autoridad legítima registra la donación.
    let register_instruction = Instruction::new_with_bytes(
        program_id,
        &transparencia_solidaria::instruction::RegisterDonation {
            donation_id,
            amount_centavos: 20000,
            reference: "DONACION-SEGURA".to_string(),
        }
        .data(),
        transparencia_solidaria::accounts::RegisterDonation {
            authority: authority.pubkey(),
            donation,
            system_program: system_program::ID,
        }
        .to_account_metas(None),
    );

    let register_message = Message::new_with_blockhash(
        &[register_instruction],
        Some(&authority.pubkey()),
        &svm.latest_blockhash(),
    );

    let register_transaction = VersionedTransaction::try_new(
        VersionedMessage::Legacy(register_message),
        &[&authority],
    )
    .unwrap();

    svm.send_transaction(register_transaction).unwrap();

    // Una wallet diferente intenta modificar la donación.
    let update_instruction = Instruction::new_with_bytes(
        program_id,
        &transparencia_solidaria::instruction::UpdateDonation {
            amount_centavos: 999999,
            reference: "CAMBIO-NO-AUTORIZADO".to_string(),
        }
        .data(),
        transparencia_solidaria::accounts::UpdateDonation {
            donation,
            authority: attacker.pubkey(),
        }
        .to_account_metas(None),
    );

    let update_message = Message::new_with_blockhash(
        &[update_instruction],
        Some(&attacker.pubkey()),
        &svm.latest_blockhash(),
    );

    let update_transaction = VersionedTransaction::try_new(
        VersionedMessage::Legacy(update_message),
        &[&attacker],
    )
    .unwrap();

    let result = svm.send_transaction(update_transaction);

    assert!(
        result.is_err(),
        "Una wallet diferente no debe poder modificar la donación"
    );

    // Comprobar que el intento no modificó los datos.
    let account = svm.get_account(&donation).unwrap();
    let mut data: &[u8] = &account.data;

    let record =
        transparencia_solidaria::state::DonationRecord::try_deserialize(&mut data).unwrap();

    assert_eq!(record.authority, authority.pubkey());
    assert_eq!(record.amount_centavos, 20000);
    assert_eq!(record.reference, "DONACION-SEGURA");
    assert!(record.is_active);
}

#[test]
fn test_reject_update_after_cancellation() {
    let program_id = transparencia_solidaria::id();
    let authority = Keypair::new();
    let donation_id: u64 = 6;
    let donation_id_bytes = donation_id.to_le_bytes();

    let donation = Pubkey::find_program_address(
        &[b"donation", authority.pubkey().as_ref(), &donation_id_bytes],
        &program_id,
    )
    .0;

    let mut svm = LiteSVM::new();

    let bytes = include_bytes!(concat!(
        env!("CARGO_TARGET_TMPDIR"),
        "/../deploy/transparencia_solidaria.so"
    ));

    svm.add_program(program_id, bytes).unwrap();
    svm.airdrop(&authority.pubkey(), 1_000_000_000).unwrap();

    // Registrar la donación.
    let register_instruction = Instruction::new_with_bytes(
        program_id,
        &transparencia_solidaria::instruction::RegisterDonation {
            donation_id,
            amount_centavos: 30000,
            reference: "DONACION-CANCELADA".to_string(),
        }
        .data(),
        transparencia_solidaria::accounts::RegisterDonation {
            authority: authority.pubkey(),
            donation,
            system_program: system_program::ID,
        }
        .to_account_metas(None),
    );

    let register_message = Message::new_with_blockhash(
        &[register_instruction],
        Some(&authority.pubkey()),
        &svm.latest_blockhash(),
    );

    let register_transaction = VersionedTransaction::try_new(
        VersionedMessage::Legacy(register_message),
        &[&authority],
    )
    .unwrap();

    svm.send_transaction(register_transaction).unwrap();

    // Cancelar la donación.
    let cancel_instruction = Instruction::new_with_bytes(
        program_id,
        &transparencia_solidaria::instruction::CancelDonation {}.data(),
        transparencia_solidaria::accounts::CancelDonation {
            donation,
            authority: authority.pubkey(),
        }
        .to_account_metas(None),
    );

    let cancel_message = Message::new_with_blockhash(
        &[cancel_instruction],
        Some(&authority.pubkey()),
        &svm.latest_blockhash(),
    );

    let cancel_transaction = VersionedTransaction::try_new(
        VersionedMessage::Legacy(cancel_message),
        &[&authority],
    )
    .unwrap();

    svm.send_transaction(cancel_transaction).unwrap();

    // Intentar actualizar después de cancelar.
    let update_instruction = Instruction::new_with_bytes(
        program_id,
        &transparencia_solidaria::instruction::UpdateDonation {
            amount_centavos: 999999,
            reference: "NO-DEBE-ACTUALIZARSE".to_string(),
        }
        .data(),
        transparencia_solidaria::accounts::UpdateDonation {
            donation,
            authority: authority.pubkey(),
        }
        .to_account_metas(None),
    );

    let update_message = Message::new_with_blockhash(
        &[update_instruction],
        Some(&authority.pubkey()),
        &svm.latest_blockhash(),
    );

    let update_transaction = VersionedTransaction::try_new(
        VersionedMessage::Legacy(update_message),
        &[&authority],
    )
    .unwrap();

    let result = svm.send_transaction(update_transaction);

    assert!(
        result.is_err(),
        "No debe permitirse actualizar una donación cancelada"
    );

    // Verificar que el historial permanece intacto.
    let account = svm.get_account(&donation).unwrap();
    let mut data: &[u8] = &account.data;

    let record =
        transparencia_solidaria::state::DonationRecord::try_deserialize(&mut data).unwrap();

    assert_eq!(record.amount_centavos, 30000);
    assert_eq!(record.reference, "DONACION-CANCELADA");
    assert!(!record.is_active);
}
