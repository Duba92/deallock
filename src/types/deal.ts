/**
 * Shared Deal types. These mirror the on-chain `Deal` account
 * decoded from the supplied Anchor IDL and Devnet accounts.
 */

export type DealStatus = 'pending' | 'funded' | 'deliveryConfirmed' | 'completed' | 'refunded';

export interface Deal {
    /** Deal PDA address (base58). */
    address: string;
    dealId: string;
    buyer: string;
    seller: string;
    title: string;
    description: string;
    amountLamports: bigint;
    /** Unix timestamp (seconds). */
    deadline: number;
    /** Unix timestamp (seconds). */
    createdAt: number;
    status: DealStatus;
    bump: number;
}

export type DealTxKind = 'create' | 'fund' | 'confirmDelivery' | 'release' | 'refund';

export interface DealTransaction {
    signature: string;
    kind: DealTxKind;
    dealAddress: string;
    walletAddress: string;
    /** Unix timestamp (seconds) — from the confirmed block time. */
    blockTime: number | null;
}

/** Form-level input before conversion to on-chain values. */
export interface DealDraft {
    seller: string;
    title: string;
    description: string;
    amountSol: string;
    /** ISO datetime-local string, e.g. "2026-12-01T18:00". */
    deadline: string;
}
