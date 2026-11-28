# DealLock - hackathon submission brief

## Project pitch

DealLock helps freelancers and clients agree on clear work terms before payment. It connects a React frontend to a Solana Devnet escrow program so buyers and sellers can create, fund, confirm delivery, release payment, and inspect deal state from blockchain accounts.

## What the demo shows

- Phantom wallet connection on Devnet, including live wallet address and SOL balance.
- Deal creation from a terms form, with real account and vault PDA derivation.
- Devnet account reads for status, buyer, seller, amount, and deadline.
- Buyer-authorized funding, seller-authorized delivery confirmation, buyer-authorized release, and deadline-gated buyer refunds.
- Confirmed transaction signatures with Solana Explorer links.
- Optional local drafts and browser-local confirmed transaction history.
- AI Deal Assistant that extracts deal fields from natural-language descriptions for review before creating an on-chain deal.
- Responsive desktop sidebar and mobile bottom navigation.
- Settings page showing wallet, network, and program details.

## Suggested demo

1. Connect a Phantom wallet (or use the built-in Temporary wallet) configured for Devnet.
2. Create a deal and approve the transaction in Phantom.
3. Use the buyer wallet to fund the new pending deal.
4. Connect the assigned seller wallet and confirm delivery before the deadline.
5. Connect as the buyer again and release payment.
6. Show the on-chain status and confirmed signatures in the app and Explorer.

Use test SOL only. Every transaction requires explicit wallet approval. Do not use valuable funds.

## Build and stack

React, TypeScript, Vite, Tailwind CSS, Solana wallet adapter, `@solana/web3.js`, and `@coral-xyz/anchor` 0.32.1. The supplied legacy IDL is preserved in `src/idl/deallock.json`; a runtime adapter makes it compatible with Anchor 0.32 without inventing account layouts or instructions.

## Verification status

The client uses the supplied IDL and configured Devnet program ID `3ftiEqxbQ5DJ4mvsL56LVxSXTR4qCKvTXBeBeUu8UFRw`. The checked-in Rust source declares the same program ID but the deployed binary has not been independently matched to the repository Rust source. No real buyer/seller transactions have been submitted as part of this coding work. The seven reported passing contract tests and the remaining failing test were not run here; no claim is made that the failing test is fixed.

## Demo

[Open the Vercel deployment](https://deallock-k9vz-git-main-duba-dida-s-projects.vercel.app/)
