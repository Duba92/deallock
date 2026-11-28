import { clusterApiUrl } from '@solana/web3.js';

/**
 * Network configuration for DealLock.
 * The app targets Solana Devnet only — no mainnet funds are ever involved.
 */
export const SOLANA_CLUSTER = 'devnet' as const;

/** Always use the public Devnet RPC; the app must never silently switch clusters. */
export const RPC_ENDPOINT: string = clusterApiUrl(SOLANA_CLUSTER);

/** DealLock program deployed on Devnet. */
export const PROGRAM_ID = '3ftiEqxbQ5DJ4mvsL56LVxSXTR4qCKvTXBeBeUu8UFRw';

/** On-chain field limits — must match the Rust program constants. */
export const DEAL_LIMITS = {
    TITLE_MAX: 64,
    DESCRIPTION_MAX: 256,
    MIN_AMOUNT_SOL: 0.001,
    MAX_AMOUNT_SOL: 1000,
    /** Minimum time between now and the deadline, in seconds. */
    MIN_DEADLINE_LEAD_SECONDS: 60 * 10,
    /** Maximum deadline horizon, in days. */
    MAX_DEADLINE_DAYS: 365,
} as const;

/** When true, enables the Temporary Demo Wallet for presentations and testing. */
export const DEMO_WALLET_ENABLED =
    import.meta.env.VITE_ENABLE_DEMO_WALLET === 'true' || import.meta.env.DEV;

export const explorerTxUrl = (signature: string): string =>
    `https://explorer.solana.com/tx/${signature}?cluster=${SOLANA_CLUSTER}`;

export const explorerAddressUrl = (address: string): string =>
    `https://explorer.solana.com/address/${address}?cluster=${SOLANA_CLUSTER}`;
