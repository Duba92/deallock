import { clusterApiUrl } from '@solana/web3.js';

/**
 * Network configuration for DealLock.
 * The app targets Solana Devnet only — no mainnet funds are ever involved.
 */
export const SOLANA_CLUSTER = 'devnet' as const;

/** Optional custom RPC (e.g. Helius/QuickNode devnet URL) via VITE_SOLANA_RPC_URL. */
export const RPC_ENDPOINT: string =
    (import.meta.env.VITE_SOLANA_RPC_URL as string | undefined) || clusterApiUrl(SOLANA_CLUSTER);

/**
 * DealLock Anchor program ID.
 * Intentionally `null` until the program is actually deployed to Devnet (Phase 4).
 * Never replace this with an invented address.
 */
export const PROGRAM_ID: string | null = null;

export const isProgramDeployed = (): boolean => PROGRAM_ID !== null;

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

export const explorerTxUrl = (signature: string): string =>
    `https://explorer.solana.com/tx/${signature}?cluster=${SOLANA_CLUSTER}`;

export const explorerAddressUrl = (address: string): string =>
    `https://explorer.solana.com/address/${address}?cluster=${SOLANA_CLUSTER}`;
