import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { getSavedDrafts } from '@/lib/drafts';
import { formatSol, lamportsToSol } from '@/lib/format';
import { useDealLock } from '@/hooks/useDealLock';

const Dashboard = () => {
    const drafts = getSavedDrafts();
    const total = drafts.reduce((sum, draft) => sum + (Number(draft.amountSol) || 0), 0);
    const { deals, loading, error, refreshDeals, connected } = useDealLock();
    useEffect(() => {
        void refreshDeals();
    }, [refreshDeals]);
    const fundedAmount = deals.filter((deal) => deal.status === 'funded' || deal.status === 'deliveryConfirmed')
        .reduce((sum, deal) => sum + lamportsToSol(deal.amountLamports), 0);
    return <div className="container py-12 md:py-16"><PageHeader eyebrow="Dashboard" title="Deal workspace" description="A live summary of Devnet escrow accounts and drafts saved in this browser." />
        <p className="mt-3 text-sm text-muted-foreground">Devnet amounts are test tokens, not mainnet value. Prepared totals are not funds held in escrow.</p>
        {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
        {!connected && <p className="mt-4 text-sm text-muted-foreground">Connect your wallet to load escrow accounts associated with your wallet.</p>}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-card p-6"><p className="text-sm text-muted-foreground">On-chain deals</p><p className="mt-2 text-3xl font-bold">{loading ? '…' : connected ? deals.length : '—'}</p></div>
            <div className="rounded-xl border border-border bg-card p-6"><p className="text-sm text-muted-foreground">Funded escrow amounts</p><p className="mt-2 text-3xl font-bold">{loading ? '…' : connected ? formatSol(fundedAmount) : '—'}</p></div>
            <div className="rounded-xl border border-border bg-card p-6"><p className="text-sm text-muted-foreground">Prepared terms</p><p className="mt-2 text-3xl font-bold">{drafts.length}</p></div>
            <div className="rounded-xl border border-border bg-card p-6"><p className="text-sm text-muted-foreground">Prepared amount total</p><p className="mt-2 text-3xl font-bold">{formatSol(total)}</p></div>
        </div>
        <div className="mt-6 flex flex-wrap gap-3"><Link to="/create" className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Create a deal</Link><Link to="/deals" className="inline-flex h-10 items-center rounded-md border border-input px-4 text-sm font-medium">View deals</Link><Link to="/assistant" className="inline-flex h-10 items-center rounded-md border border-input px-4 text-sm font-medium">AI Deal Assistant</Link></div>
    </div>;
};
export default Dashboard;
