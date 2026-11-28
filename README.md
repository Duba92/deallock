# DealLock

Solana Devnet escrow frontend for structuring buyer/seller terms, creating escrow deals, tracking on-chain status, and invoking the deployed program's deal actions with wallet approval.

> **Devnet application.** DealLock runs on Solana Devnet with test SOL only. The frontend uses the supplied Anchor IDL; the deployed binary has not been independently matched to the repository Rust source. **Do not use valuable funds.** Every transaction is signed through your connected wallet; the application does not independently initiate transfers.

## Project pitch

DealLock helps freelancers and clients agree on clear work terms before payment. It connects a React frontend to a Solana Devnet escrow program so buyers and sellers can create, fund, confirm delivery, release payment, and inspect deal state from blockchain accounts.

## Two modes

DealLock runs in one of two modes, selected when you connect:

### Real Wallet mode
Connect any Solana Wallet Standard wallet (Phantom, Solflare, Backpack, Glow, etc.) to interact with real Solana Devnet accounts and transactions. Every action requires wallet approval and is recorded on-chain.

### Temporary Demo Wallet mode
A built-in Temporary Demo Wallet lets you explore the full escrow flow without installing anything. Two independent identities (Buyer and Seller) each start with 100.00 DEMO SOL. All simulated transactions, balances, and deal records are stored in this browser only — they are not recorded on the Solana blockchain. The Temporary Demo Wallet is for presentations and testing; it is **not** a secure key manager and must not hold valuable funds.

Enable with `VITE_ENABLE_DEMO_WALLET=true` (enabled by default in development).

## Features

- Connect/disconnect Phantom on Solana Devnet; view connected address and SOL balance.
- Create deals with a real `createDeal` instruction and the exact buyer/deal ID PDA and vault PDA seeds.
- Load Deal accounts from Devnet: buyer/seller, amount, deadline, timestamps, status.
- Submit `fundDeal`, seller-signed `confirmDelivery`, buyer-signed `releasePayment`, and eligible buyer `refundExpired` transactions.
- Gate actions by the latest fetched status, signer role, and confirmed Devnet block time; the program remains authoritative.
- Show a transaction signature and Devnet Explorer link only after Anchor's confirmed RPC call resolves.
- Keep optional local prepared terms and confirmed-signature history separate from on-chain accounts.
- AI Deal Assistant that extracts deal fields from natural-language descriptions for review before creating an on-chain deal.
- Responsive desktop right sidebar and mobile bottom navigation.
- Settings page showing wallet, network, and program details.
- Temporary Demo Wallet with buyer/seller role switching and simulated escrow lifecycle.

## Network and program

| Item | Value |
|------|-------|
| Cluster | Solana Devnet only (`src/config/solana.ts`) |
| Program ID | `3ftiEqxbQ5DJ4mvsL56LVxSXTR4qCKvTXBeBeUu8UFRw` |
| Supplied interface | `src/idl/deallock.json` (verbatim) |
| Anchor client | `@coral-xyz/anchor` 0.32.1 |

The runtime adapter in `src/lib/deallock-client.ts` reshapes the legacy IDL to Anchor 0.32's current format and derives standard Anchor discriminators with byte-safe SHA-256. It does not add instructions, account layouts, or enum variants.

## Wallets

Any Solana Wallet Standard wallet (Phantom, Solflare, Backpack, Glow, etc.) can be connected on Devnet. Wallet approval is required for every transaction; the app never initiates transfers on its own.

A built-in **Temporary Demo Wallet** is available for instant zero-install testing. It generates a genuine in-browser keypair per identity (Buyer and Seller) and signs simulated transactions. Its secret key is stored only in this browser's `localStorage` under `deallock:demo-wallet:v1` and is never rendered in the UI. The Temporary Demo Wallet is **Devnet-only** — it must not be used on mainnet, is not a secure key manager, and should never hold valuable funds. For anything beyond a quick demo, use a dedicated wallet such as Phantom.

## Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_SOLANA_RPC_URL` | `clusterApiUrl('devnet')` | Custom Solana Devnet RPC endpoint |
| `VITE_ENABLE_DEMO_WALLET` | `true` in dev, `false` otherwise | Enable the Temporary Demo Wallet |

Set `VITE_ENABLE_DEMO_WALLET=true` explicitly to enable demo mode in production deployments.

## Run locally

Requires Node.js 22.x (22.12 or newer) and npm.

```bash
npm ci
npm run dev
```

Vite prints the local development URL.

Quality checks:

```bash
npm run lint      # eslint
npm run typecheck # tsc -b
npm run build     # typecheck + vite build
npm start         # preview production build
```

## Buyer and seller workflows (Real Wallet mode)

1. Switch Phantom to Devnet and obtain test SOL from the Solana faucet.
2. Connect your wallet, create a deal, and approve the transaction.
3. Use the buyer wallet to fund the pending deal.
4. Open the same Devnet deal using the seller wallet and confirm delivery before the deadline.
5. Reconnect as the buyer to release payment after delivery confirmation.
6. For an expired funded deal, the buyer may request a refund only after Devnet's confirmed block time is past the deadline.

Transactions are not submitted during builds or automated checks. Real buyer/seller transaction testing requires the user to approve each operation in Phantom.

## Demo workflow (Temporary Demo Wallet mode)

Enable `VITE_ENABLE_DEMO_WALLET=true`, then:

1. Connect the Temporary Wallet and select **Buyer**.
2. Create a deal for the Seller Demo Wallet address.
3. Enter title, description, amount, and deadline; create the demo deal.
4. Switch to **Seller**; find and open the assigned deal.
5. Confirm delivery before the deadline.
6. Switch back to **Buyer**; release payment.
7. Verify the deal becomes **Completed** and both balances update.
8. View simulated transaction history.
9. Use **Reset Demo Data** to clear all demo records.

Switching roles preserves each identity's balance and deal history.

## Build and stack

React, TypeScript, Vite, Tailwind CSS, Solana wallet adapter, `@solana/web3.js`, and `@coral-xyz/anchor` 0.32.1. The supplied legacy IDL is preserved in `src/idl/deallock.json`; a runtime adapter makes it compatible with Anchor 0.32 without inventing account layouts or instructions.

## Verification status

The client uses the supplied IDL and configured Devnet program ID `3ftiEqxbQ5DJ4mvsL56LVxSXTR4qCKvTXBeBeUu8UFRw`. The checked-in Rust source declares the same program ID but the deployed binary has not been independently matched to the repository Rust source. No real buyer/seller transactions have been submitted as part of this coding work.

## Deploy

Push this repository to GitHub and import it in Netlify (or Vercel) using the Vite preset:

- Build command: `npm run build`
- Output directory: `dist`

The public Devnet RPC is configured in the app; no Vite secrets are required. Never add wallet private keys or seed phrases to the repository or deployment settings. Enable `VITE_ENABLE_DEMO_WALLET=true` only when you deliberately want demo mode available.

## Live demo

[Open on Netlify](https://deallock.netlify.app/)

To run locally: `npm ci && npm run dev`.
