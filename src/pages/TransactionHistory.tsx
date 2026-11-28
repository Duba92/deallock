import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useConnection } from '@solana/wallet-adapter-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { ProgramStatusNotice } from '@/components/layout/ProgramStatusNotice';
import { explorerAddressUrl, explorerTxUrl } from '@/config/solana';
import { formatDateTime } from '@/lib/format';
import { getConfirmedTransactions } from '@/lib/transactions';
import type { DealTransaction } from '@/types/deal';
import { getSolanaErrorMessage } from '@/hooks/useDealLock';

const ACTION_LABEL: Record<DealTransaction['kind'], string> = {
    create: 'Deal created',
    fund: 'Escrow funded',
    confirmDelivery: 'Delivery confirmed',
    release: 'Payment released',
    refund: 'Refund completed',
};

const TransactionHistory = () => {
    const { connection } = useConnection();
    const [transactions, setTransactions] = useState<DealTransaction[]>([]);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        const loadHistory = async () => {
            setLoading(true);
            setError('');
            setNotice('');
            try {
                const saved = getConfirmedTransactions();
                if (!saved.length) {
                    if (!cancelled) setTransactions([]);
                    return;
                }
                const statuses = await connection.getSignatureStatuses(
                    saved.map((transaction) => transaction.signature),
                    { searchTransactionHistory: true },
                );
                const verified = saved.filter((_, index) => {
                    const status = statuses.value[index];
                    return status !== null
                        && status.err === null
                        && (status.confirmationStatus === 'confirmed' || status.confirmationStatus === 'finalized');
                });
                if (!cancelled) {
                    setTransactions(verified);
                    if (verified.length < saved.length) {
                        setNotice('Some browser-saved signatures could not be verified as confirmed Devnet transactions and were hidden.');
                    }
                }
            } catch (cause) {
                if (!cancelled) setError(getSolanaErrorMessage(cause));
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        void loadHistory();
        return () => { cancelled = true; };
    }, [connection]);

    return <div className="container py-12 md:py-16">
        <PageHeader eyebrow="Transaction History" title="Confirmed Devnet activity" description="Only signatures returned after confirmed on-chain transactions appear here. History is saved locally in this browser." />
        <div className="mt-8"><ProgramStatusNotice /></div>
        {error && <p role="alert" className="mt-5 text-sm text-destructive">{error}</p>}
        {loading && <p role="status" className="mt-5 text-sm text-muted-foreground">Verifying saved signatures against Solana Devnet…</p>}
        {notice && <p role="status" className="mt-5 text-sm text-muted-foreground">{notice}</p>}
        {transactions.length ? <div className="mt-6 grid max-w-3xl gap-4">{transactions.map((transaction) => <article key={transaction.signature} className="rounded-xl border border-border bg-card p-5 shadow-card">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <h2 className="font-semibold">{ACTION_LABEL[transaction.kind]}</h2>
                <span className="text-sm text-muted-foreground">{transaction.blockTime === null ? 'Confirmed on Devnet' : formatDateTime(transaction.blockTime)}</span>
            </div>
            <p className="mt-3 break-all font-mono text-xs">{transaction.signature}</p>
            <p className="mt-2 break-all text-sm text-muted-foreground">Wallet: {transaction.walletAddress}</p>
            <div className="mt-3 flex flex-wrap gap-4 text-sm">
                <a className="inline-flex items-center gap-1 font-medium text-primary underline" href={explorerTxUrl(transaction.signature)} target="_blank" rel="noreferrer">View transaction on Explorer</a>
                <Link className="font-medium text-primary underline" to={`/deals/${transaction.dealAddress}`}>View deal</Link>
                <a className="font-medium text-primary underline" href={explorerAddressUrl(transaction.dealAddress)} target="_blank" rel="noreferrer">View deal account</a>
            </div>
        </article>)}</div> : !error && <div className="mt-6 rounded-xl border border-dashed border-input p-8 text-center">
            <p className="text-muted-foreground">No confirmed DealLock transactions are saved in this browser yet.</p>
            <Link to="/deals" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">View on-chain deals</Link>
        </div>}
    </div>;
};

export default TransactionHistory;
