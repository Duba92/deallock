import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useConnection } from '@solana/wallet-adapter-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { explorerAddressUrl, explorerTxUrl } from '@/config/solana';
import { formatDateTime } from '@/lib/format';
import { getConfirmedTransactions } from '@/lib/transactions';
import { demoWallet } from '@/lib/demo-wallet';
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
    const [demoTransactions, setDemoTransactions] = useState<{ id: string; kind: string; dealId: string; dealTitle: string; amountSol: number; from: string; to: string; status: string; timestamp: number }[]>([]);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [loading, setLoading] = useState(true);
    const demoActive = demoWallet.activeRole !== null;

    const demoIdentity = demoWallet.currentIdentity;

    useEffect(() => {
        if (demoActive) {
            const address = demoIdentity?.address;
            const role = demoWallet.activeRole;
            if (!address || !role) return;
            const all = demoWallet.getTransactionsForRole(role);
            setDemoTransactions(all.filter((t) => t.from === address || t.to === address));
            setLoading(false);
            return;
        }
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
    }, [connection, demoActive, demoIdentity?.address]);

    return (
        <div className="container py-12 md:py-16">
            <PageHeader
                eyebrow="Transaction History"
                title={demoActive ? 'Demo transactions' : 'Confirmed Devnet activity'}
                description={demoActive
                    ? 'Simulated demo transactions. These are not recorded on the Solana blockchain.'
                    : 'Only signatures returned after confirmed on-chain transactions appear here. History is saved locally in this browser.'}
            />
            {error && <p role="alert" className="mt-5 text-sm text-destructive">{error}</p>}
            {loading && <p role="status" className="mt-5 text-sm text-muted-foreground">Loading transactions…</p>}
            {notice && <p role="status" className="mt-5 text-sm text-muted-foreground">{notice}</p>}
            <div className="mt-6 grid max-w-3xl gap-4">
                {demoActive && demoTransactions.length > 0 ? (
                    demoTransactions.map((transaction) => (
                        <article key={transaction.id} className="rounded-xl border border-border bg-card p-5 shadow-card">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <h2 className="font-semibold">{ACTION_LABEL[transaction.kind as keyof typeof ACTION_LABEL] || transaction.kind}</h2>
                                <span className="text-sm text-muted-foreground">{new Date(transaction.timestamp).toLocaleString()}</span>
                            </div>
                            <p className="mt-3 break-all font-mono text-xs text-warning">{transaction.id}</p>
                            <p className="mt-2 break-all text-sm text-muted-foreground">From: {transaction.from}</p>
                            <p className="mt-1 break-all text-sm text-muted-foreground">To: {transaction.to}</p>
                            <p className="mt-2 text-sm text-muted-foreground">Amount: {transaction.amountSol.toFixed(2)} DEMO SOL</p>
                            <div className="mt-3 flex flex-wrap gap-4 text-sm">
                                <Link className="font-medium text-primary underline" to={`/deals/${transaction.dealId}`}>View deal</Link>
                            </div>
                            <p className="mt-2 text-[10px] text-warning">Simulated demo transaction — not on Solana Devnet</p>
                        </article>
                    ))
                ) : transactions.length ? (
                    transactions.map((transaction) => (
                        <article key={transaction.signature} className="rounded-xl border border-border bg-card p-5 shadow-card">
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
                        </article>
                    ))
                ) : (
                    <div className="mt-6 rounded-xl border border-dashed border-input p-8 text-center">
                        <p className="text-muted-foreground">{demoActive ? 'No demo transactions yet.' : 'No confirmed DealLock transactions are saved in this browser yet.'}</p>
                        <Link to="/deals" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">View deals</Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TransactionHistory;
