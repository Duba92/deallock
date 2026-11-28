import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { getSavedDrafts } from '@/lib/drafts';
import { formatSol } from '@/lib/format';

const Dashboard = () => {
    const drafts = getSavedDrafts();
    const total = drafts.reduce((sum, draft) => sum + (Number(draft.amountSol) || 0), 0);
    return <div className="container py-12 md:py-16"><PageHeader eyebrow="Dashboard" title="Deal workspace" description="A quick view of drafts saved in this browser." />
        <div className="mt-8 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">DealLock has no deployed on-chain program yet. Draft totals below are not funds held in escrow.</div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2"><div className="rounded-xl border border-border bg-card p-6"><p className="text-sm text-muted-foreground">Local drafts</p><p className="mt-2 text-3xl font-bold">{drafts.length}</p></div><div className="rounded-xl border border-border bg-card p-6"><p className="text-sm text-muted-foreground">Draft amount total</p><p className="mt-2 text-3xl font-bold">{formatSol(total)}</p></div></div>
        <div className="mt-6 flex flex-wrap gap-3"><Link to="/create" className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Prepare a deal</Link><Link to="/deals" className="inline-flex h-10 items-center rounded-md border border-input px-4 text-sm font-medium">View drafts</Link></div>
    </div>;
};
export default Dashboard;

