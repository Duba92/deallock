import type { DealTransaction } from '@/types/deal';

const STORAGE_KEY = 'deallock:confirmed-transactions:v1';
const VALID_KINDS = ['create', 'fund', 'confirmDelivery', 'release', 'refund'];
const MAX_SAVED_TRANSACTIONS = 100;

export const getConfirmedTransactions = (): DealTransaction[] => {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(saved)) throw new Error('Saved transaction history has an invalid format.');
    return saved.filter((value): value is DealTransaction => {
        if (!value || typeof value !== 'object') return false;
        const transaction = value as Partial<DealTransaction>;
        return typeof transaction.signature === 'string'
            && typeof transaction.kind === 'string'
            && VALID_KINDS.includes(transaction.kind)
            && typeof transaction.dealAddress === 'string'
            && typeof transaction.walletAddress === 'string'
            && (transaction.blockTime === null || typeof transaction.blockTime === 'number');
    });
};

export const saveConfirmedTransaction = (transaction: DealTransaction): void => {
    const current = getConfirmedTransactions();
    if (current.some((saved) => saved.signature === transaction.signature)) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify([transaction, ...current].slice(0, MAX_SAVED_TRANSACTIONS)));
};
