# DealLock

DealLock is a Solana escrow frontend project. The current build supports local deal drafts; it does not create escrow accounts, submit transactions, or transfer SOL because the Anchor program has not been implemented and deployed.

## Run locally

1. Install Node.js and npm.
2. From the project folder, run `npm install`.
3. Run `npm run dev` and open the local URL printed by Vite.

To serve a production build locally:

```bash
npm run build
npm start
```

## Deploy

This project is configured for Vercel. It uses the existing `vercel.json` SPA rewrite and
outputs to `dist`.

Deploy from the project directory with Vercel CLI:

```bash
npx vercel
npx vercel --prod
```

Set `VITE_SOLANA_RPC_URL` in the deployment environment only when a public custom Devnet RPC
is needed. Do not place private RPC credentials or wallet keypairs in Vite environment variables.

The app targets Solana Devnet for wallet display and balance lookup. Set `VITE_SOLANA_RPC_URL` in `.env` to use a custom Devnet RPC; otherwise the public Devnet endpoint is used. Vite variables are included in browser code, so use only public RPC credentials with appropriate rate limits.

## Current features

- Connect a Phantom wallet and view its Devnet address and balance.
- Create, validate, edit, review, and delete deal drafts stored in the current browser.
- Extract basic deal fields from text in the browser and review them in the draft form.
- View draft totals on the dashboard.

Drafts are not shared with another user and are not blockchain records. The deal helper is a small local text parser, not an AI service. On-chain deal creation, funding, release, refunds, and transaction history require a reviewed and deployed Solana program plus its client integration.

