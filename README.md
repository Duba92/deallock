# DealLock

DealLock is a Solana Devnet escrow frontend for structuring buyer/seller terms, creating escrow deals, tracking on-chain status, and invoking the deployed program's deal actions with Phantom approval.

> **Devnet/testing notice:** The frontend uses the supplied legacy Anchor IDL at `src/idl/deallock.json` and the configured program ID. The repository Rust source does not match that interface, and the deployed binary has not been independently verified against the supplied IDL. Use Devnet test SOL only; do not rely on this prototype for valuable funds.

## What works

- Connect/disconnect Phantom on Solana Devnet and view the connected address and SOL balance.
- Create deals with a real `createDeal` instruction and the exact buyer/deal ID PDA and vault PDA seeds.
- Load Deal accounts from Devnet, including buyer/seller, amount, deadline, timestamps, and status.
- Submit `fundDeal`, seller-signed `confirmDelivery`, buyer-signed `releasePayment`, and eligible buyer `refundExpired` transactions.
- Gate actions by the latest fetched status, signer role, and confirmed Devnet block time; the program remains authoritative.
- Show a transaction signature and Devnet Explorer link only after Anchor's confirmed RPC call resolves.
- Keep optional local drafts and confirmed-signature history separate from on-chain accounts.

No private keys or seed phrases are requested or stored. Every transaction is signed through the connected Phantom wallet; the application does not independently initiate transfers.

## Run locally

Use Node.js 22.x (22.12 or newer) and npm:

```bash
npm ci
npm run dev
```

Quality checks:

```bash
npm run lint
npm run typecheck
npm run build
```

Vite prints the local development URL. To preview the production build, run `npm run build` followed by `npm start`.

## Network and program

- Cluster: Solana Devnet only (`src/config/solana.ts`)
- Program ID: `3ftiEqxbQ5DJ4mvsL56LVxSXTR4qCKvTXBeBeUu8UFRw`
- Supplied interface: `src/idl/deallock.json` (kept verbatim)
- Anchor client: `@coral-xyz/anchor` 0.32.1

The runtime adapter in `src/lib/deallock-client.ts` reshapes the legacy IDL to Anchor 0.32's current format and derives standard Anchor discriminators with byte-safe SHA-256. It does not add instructions, account layouts, or enum variants.

## Try the buyer and seller flow

1. Switch Phantom to Devnet and obtain test SOL from the Solana faucet.
2. Connect Phantom, create a deal, and approve the transaction.
3. Use the buyer wallet to fund the pending deal.
4. Open the same Devnet deal using the assigned seller wallet and confirm delivery before the deadline.
5. Reconnect as the buyer to release payment after delivery confirmation.
6. For an expired funded deal, the buyer may request a refund only after Devnet's confirmed block time is past the deadline.

Transactions are not submitted during builds or automated checks. Real buyer/seller transaction testing requires the user to approve each operation in Phantom.

## GitHub and Vercel

Push the reviewed project to GitHub, import the repository in Vercel, and use the Vite preset with:

- Build command: `npm run build`
- Output directory: `dist`

The public Devnet RPC is configured in the app; no Vite secrets are required. Never add wallet private keys or seed phrases to the repository or deployment settings.

See [HACKATHON_SUBMISSION.md](HACKATHON_SUBMISSION.md) for a concise demo brief.
