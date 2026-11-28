import { PublicKey } from '@solana/web3.js';
import { DEAL_LIMITS } from '@/config/solana';
import type { DealDraft } from '@/types/deal';

export type DealDraftErrors = Partial<Record<keyof DealDraft, string>>;

export const isValidSolanaAddress = (value: string): boolean => {
    try {
        const key = new PublicKey(value.trim());
        return PublicKey.isOnCurve(key.toBytes());
    } catch {
        return false;
    }
};

const SOL_AMOUNT_PATTERN = /^\d+(\.\d{1,9})?$/;

/**
 * Client-side validation for a deal draft.
 * This is a UX convenience only — the Anchor program re-checks every rule on-chain.
 */
export const validateDealDraft = (draft: DealDraft, buyer?: string | null): DealDraftErrors => {
    const errors: DealDraftErrors = {};

    const seller = draft.seller.trim();
    if (!seller) errors.seller = 'Seller wallet address is required.';
    else if (!isValidSolanaAddress(seller)) errors.seller = 'This is not a valid Solana wallet address.';
    else if (buyer && seller === buyer) errors.seller = 'Seller cannot be your own wallet.';

    const title = draft.title.trim();
    if (!title) errors.title = 'Give the deal a short title.';
    else if (new TextEncoder().encode(title).length > DEAL_LIMITS.TITLE_MAX)
        errors.title = `Title must be ${DEAL_LIMITS.TITLE_MAX} bytes or fewer.`;

    const description = draft.description.trim();
    if (!description) errors.description = 'Describe what the seller must deliver.';
    else if (new TextEncoder().encode(description).length > DEAL_LIMITS.DESCRIPTION_MAX)
        errors.description = `Description must be ${DEAL_LIMITS.DESCRIPTION_MAX} bytes or fewer.`;

    const amount = draft.amountSol.trim();
    if (!amount) errors.amountSol = 'Enter the agreed amount in SOL.';
    else if (!SOL_AMOUNT_PATTERN.test(amount)) errors.amountSol = 'Use a number with up to 9 decimals.';
    else {
        const value = Number(amount);
        if (value < DEAL_LIMITS.MIN_AMOUNT_SOL) errors.amountSol = `Minimum is ${DEAL_LIMITS.MIN_AMOUNT_SOL} SOL.`;
        else if (value > DEAL_LIMITS.MAX_AMOUNT_SOL) errors.amountSol = `Maximum is ${DEAL_LIMITS.MAX_AMOUNT_SOL} SOL.`;
    }

    if (!draft.deadline) errors.deadline = 'Choose a delivery deadline.';
    else {
        const deadlineMs = new Date(draft.deadline).getTime();
        const now = Date.now();
        if (Number.isNaN(deadlineMs)) errors.deadline = 'Invalid date.';
        else if (deadlineMs < now + DEAL_LIMITS.MIN_DEADLINE_LEAD_SECONDS * 1000)
            errors.deadline = 'Deadline must be at least 10 minutes from now.';
        else if (deadlineMs > now + DEAL_LIMITS.MAX_DEADLINE_DAYS * 86_400_000)
            errors.deadline = `Deadline must be within ${DEAL_LIMITS.MAX_DEADLINE_DAYS} days.`;
    }

    return errors;
};
