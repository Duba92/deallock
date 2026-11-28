/**
 * Shared Deal types. These mirror the on-chain `Deal` account
 * that will be defined in the Anchor program (Phase 2).
 */

export type DealStatus = 'pending' | 'funded' | 'completed' | 'refunded';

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

export type DealTxKind = 'create' | 'fund' | 'release' | 'refund';

export interface DealTransaction {
    signature: string;
    kind: DealTxKind;
    dealAddress: string;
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
