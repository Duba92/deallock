import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { deleteDraft, getSavedDrafts } from '@/lib/drafts';
import { formatSol } from '@/lib/format';

const MyDeals = () => {
    const [drafts, setDrafts] = useState(getSavedDrafts);
    const [notice, setNotice] = useState('');
    const remove = (id: string) => {
        try {
            deleteDraft(id);
            setNotice('');
            setDrafts(getSavedDrafts());
        } catch {
            setNotice('Could not delete the draft. Check browser storage settings and try again.');
        }
    };
    return <div className="container py-12 md:py-16">
        <PageHeader eyebrow="My Deals" title="Your saved drafts" description="These drafts are stored only in this browser. They are not on-chain escrow deals." />
        <div className="mt-8 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">On-chain deal lookup and actions require a deployed DealLock program. No real deal activity is shown here.</div>
        {notice && <p role="status" className="mt-4 text-sm text-destructive">{notice}</p>}
        <div className="mt-6 grid max-w-3xl gap-4">{drafts.length ? drafts.map((draft) => <article key={draft.id} className="rounded-xl border border-border bg-card p-5 shadow-card">
            <div className="flex flex-wrap items-start justify-between gap-4"><div><Link to={`/deals/${draft.id}`} className="text-lg font-bold hover:text-primary">{draft.title}</Link><p className="mt-1 text-sm text-muted-foreground">{formatSol(Number(draft.amountSol))} - Saved {new Date(draft.savedAt).toLocaleString()}</p></div><Button variant="outline" size="sm" onClick={() => remove(draft.id)}>Delete</Button></div>
            <p className="mt-3 break-all text-sm">Seller: <span className="font-mono">{draft.seller}</span></p><p className="mt-2 text-sm text-muted-foreground">Deadline: {new Date(draft.deadline).toLocaleString()}</p><p className="mt-3 text-sm">{draft.description}</p>
        </article>) : <div className="rounded-xl border border-dashed border-input p-8 text-center"><p className="text-muted-foreground">No drafts saved yet.</p><Link to="/create" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">Prepare a deal draft</Link></div>}</div>
    </div>;
};
export default MyDeals;

