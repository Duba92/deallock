import { useCallback, useMemo, useState } from 'react';
import { useConnection, useWallet, useAnchorWallet } from '@solana/wallet-adapter-react';
import type { DealDraft } from '@/types/deal';
import {
    createDealLockProgram,
    createOnChainDeal,
    fetchOnChainDeal,
    fetchOnChainDeals,
    getConfirmedChainTime,
    submitDealAction,
    type DealAction,
    type SubmittedDealTransaction,
} from '@/lib/deallock-client';
import { saveConfirmedTransaction } from '@/lib/transactions';

const transactionHistoryWarning =
    'The transaction was confirmed on Devnet, but could not be saved to this browser’s local history.';

export const getSolanaErrorMessage = (error: unknown): string => {
    const message = error instanceof Error ? error.message : String(error);
    if (/user rejected|user denied|rejected the request|declined/i.test(message)) {
        return 'The wallet rejected the transaction. No transaction was submitted.';
    }
    if (/insufficient funds|attempt to debit|insufficient lamports/i.test(message)) {
            return 'Insufficient SOL for this transaction and its network fee. Add Devnet SOL to your wallet and retry.';
    }
    if (/429|rate limit|timeout|network|fetch failed|failed to fetch|rpc/i.test(message)) {
        return 'Could not complete the Devnet request. Check your connection and try again.';
    }
    return message || 'The transaction failed. Check your wallet and Devnet, then try again.';
};

export const useDealLock = () => {
    const { connection } = useConnection();
    const { publicKey, connected } = useWallet();
    const anchorWallet = useAnchorWallet();
    const program = useMemo(
        () => createDealLockProgram(connection, anchorWallet),
        [anchorWallet, connection],
    );
    const [deals, setDeals] = useState<Awaited<ReturnType<typeof fetchOnChainDeals>>>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const refreshDeals = useCallback(async (): Promise<boolean> => {
        if (!publicKey) {
            setDeals([]);
            setError(null);
            return true;
        }
        setLoading(true);
        setError(null);
        try {
            const nextDeals = await fetchOnChainDeals(program, publicKey.toBase58());
            setDeals(nextDeals);
            return true;
        } catch (cause) {
            setError(getSolanaErrorMessage(cause));
            return false;
        } finally {
            setLoading(false);
        }
    }, [program, publicKey]);

    const requireSigner = useCallback(() => {
        if (!connected || !publicKey || !anchorWallet || !anchorWallet.publicKey.equals(publicKey)) {
            throw new Error('Connect your wallet on Solana Devnet before creating or changing an escrow deal.');
        }
        return publicKey;
    }, [anchorWallet, connected, publicKey]);

    const finishConfirmedTransaction = useCallback(async (
        transaction: SubmittedDealTransaction,
        walletAddress: string,
    ): Promise<SubmittedDealTransaction & { historyWarning?: string }> => {
        try {
            saveConfirmedTransaction({
                signature: transaction.signature,
                kind: transaction.kind,
                dealAddress: transaction.dealAddress,
                walletAddress,
                blockTime: null,
            });
            return transaction;
        } catch {
            return { ...transaction, historyWarning: transactionHistoryWarning };
        }
    }, []);

    const createDeal = useCallback(async (draft: DealDraft) => {
        const signer = requireSigner();
        const submitted = await createOnChainDeal(program, signer, draft);
        const confirmed = await finishConfirmedTransaction(submitted, signer.toBase58());
        await refreshDeals();
        return confirmed;
    }, [finishConfirmedTransaction, program, refreshDeals, requireSigner]);

    const actOnDeal = useCallback(async (address: string, action: DealAction) => {
        const signer = requireSigner();
        const submitted = await submitDealAction(program, connection, signer, address, action);
        const confirmed = await finishConfirmedTransaction(submitted, signer.toBase58());
        await refreshDeals();
        return confirmed;
    }, [connection, finishConfirmedTransaction, program, refreshDeals, requireSigner]);

    const loadDeal = useCallback((address: string) => fetchOnChainDeal(program, address), [program]);
    const getChainTime = useCallback(() => getConfirmedChainTime(connection), [connection]);

    return {
        deals,
        loading,
        error,
        refreshDeals,
        loadDeal,
        getChainTime,
        createDeal,
        actOnDeal,
        connected,
        publicKey,
    };
};

