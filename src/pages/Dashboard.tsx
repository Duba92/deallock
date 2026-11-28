import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { getSavedDrafts } from '@/lib/drafts';
import { formatSol, lamportsToSol } from '@/lib/format';
import { useDealLock } from '@/hooks/useDealLock';
import { demoWallet } from '@/lib/demo-wallet';
import { DEMO_WALLET_ENABLED } from '@/config/solana';

const Dashboard = () => {
    const drafts = getSavedDrafts();
    const total = drafts.reduce((sum, draft) => sum + (Number(draft.amountSol) || 0), 0);
    const { deals, loading, error, refreshDeals, connected } = useDealLock();
    const demoActive = demoWallet.activeRole !== null;
    const demoBalance = demoWallet.getCurrentBalance();

    useEffect(() => {
        if (!demoActive && connected) {
            void refreshDeals();
        }
    }, [refreshDeals, demoActive, connected]);

    const fundedAmount = deals
        .filter((deal) => deal.status === 'funded' || deal.status === 'deliveryConfirmed')
        .reduce((sum, deal) => sum + lamportsToSol(deal.amountLamports), 0);

    return (
        <div className="container py-12 md:py-16">
            <PageHeader
                eyebrow="Dashboard"
                title="Deal workspace"
                description="A live summary of escrow accounts and prepared terms."
            />
            <p className="mt-3 text-sm text-muted-foreground">
                Devnet amounts are test tokens, not mainnet value. Prepared terms are not funds held in escrow.
            </p>
            {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
            {!connected && !demoActive && <p className="mt-4 text-sm text-muted-foreground">Connect your wallet to load escrow accounts.</p>}

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-border bg-card p-6">
                    <p className="text-sm text-muted-foreground">
                        {demoActive ? 'Active demo identity' : 'On-chain deals'}
                    </p>
                    <p className="mt-2 text-3xl font-bold">
                        {loading ? '…' : demoActive ? '1' : connected ? deals.length : '—'}
                    </p>
                </div>
                <div className="rounded-xl border border-border bg-card p-6">
                    <p className="text-sm text-muted-foreground">
                        {demoActive ? 'Demo balance (DEMO SOL)' : 'Funded escrow amounts'}
                    </p>
                    <p className="mt-2 text-3xl font-bold">
                        {demoActive && demoBalance !== null
                            ? `${demoBalance.toFixed(2)} DEMO`
                            : loading ? '…' : connected ? formatSol(fundedAmount) : '—'}
                    </p>
                </div>
                <div className="rounded-xl border border-border bg-card p-6">
                    <p className="text-sm text-muted-foreground">Prepared terms</p>
                    <p className="mt-2 text-3xl font-bold">{drafts.length}</p>
                </div>
                <div className="rounded-xl border border-border bg-card p-6">
                    <p className="text-sm text-muted-foreground">Prepared amount total</p>
                    <p className="mt-2 text-3xl font-bold">{formatSol(total)}</p>
                </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/create" className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">
                    Create a deal
                </Link>
                <Link to="/deals" className="inline-flex h-10 items-center rounded-md border border-input px-4 text-sm font-medium">
                    View deals
                </Link>
                {DEMO_WALLET_ENABLED && (
                    <Link to="/assistant" className="inline-flex h-10 items-center rounded-md border border-input px-4 text-sm font-medium">
                        AI Deal Assistant
                    </Link>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
