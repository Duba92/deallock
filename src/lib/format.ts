import { LAMPORTS_PER_SOL } from '@solana/web3.js';
import type { DealStatus } from '@/types/deal';

export const shortenAddress = (address: string, chars = 4): string =>
    address.length <= chars * 2 + 1 ? address : `${address.slice(0, chars)}…${address.slice(-chars)}`;

export const lamportsToSol = (lamports: bigint | number): number => Number(lamports) / LAMPORTS_PER_SOL;

/** Converts a SOL decimal string to lamports without floating-point drift. */
export const solToLamports = (sol: string): bigint => {
    const [whole, frac = ''] = sol.trim().split('.');
    const fracPadded = (frac + '000000000').slice(0, 9);
    return BigInt(whole || '0') * BigInt(LAMPORTS_PER_SOL) + BigInt(fracPadded);
};

export const formatSol = (sol: number, maxDecimals = 4): string =>
    `${sol.toLocaleString(undefined, { maximumFractionDigits: maxDecimals })} SOL`;

export const formatDateTime = (unixSeconds: number): string =>
    new Date(unixSeconds * 1000).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
    });

export const STATUS_LABEL: Record<DealStatus, string> = {
    pending: 'Pending',
    funded: 'Funded',
    deliveryConfirmed: 'Delivery confirmed',
    completed: 'Completed',
    refunded: 'Refunded',
};
