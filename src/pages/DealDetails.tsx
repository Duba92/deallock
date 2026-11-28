import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { getSavedDrafts } from '@/lib/drafts';
import { formatSol } from '@/lib/format';

const DealDetails = () => {
    const { dealAddress } = useParams();
    const draft = getSavedDrafts().find((item) => item.id === dealAddress);
    if (!draft) return <div className="container py-12"><PageHeader eyebrow="Deal Details" title="Draft not found" description="This local draft may have been deleted or saved in a different browser." /><Link to="/deals" className="mt-5 inline-block text-primary underline">Return to saved drafts</Link></div>;
    return <div className="container py-12 md:py-16"><PageHeader eyebrow="Local Draft" title={draft.title} description="Review the details saved in this browser." />
        <div className="mt-8 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">This is a draft only. It has no on-chain address, has not been funded, and cannot transfer SOL.</div>
        <dl className="mt-6 grid max-w-2xl gap-4 rounded-xl border border-border bg-card p-6"><div><dt className="text-sm text-muted-foreground">Seller wallet</dt><dd className="mt-1 break-all font-mono text-sm">{draft.seller}</dd></div><div><dt className="text-sm text-muted-foreground">Amount</dt><dd className="mt-1">{formatSol(Number(draft.amountSol))}</dd></div><div><dt className="text-sm text-muted-foreground">Delivery deadline</dt><dd className="mt-1">{new Date(draft.deadline).toLocaleString()}</dd></div><div><dt className="text-sm text-muted-foreground">Description</dt><dd className="mt-1 whitespace-pre-wrap">{draft.description}</dd></div><div><dt className="text-sm text-muted-foreground">Saved</dt><dd className="mt-1">{new Date(draft.savedAt).toLocaleString()}</dd></div></dl>
        <div className="mt-5 flex gap-4"><Link to="/create" state={{ draft, savedId: draft.id }} className="text-sm font-semibold text-primary hover:underline">Edit draft</Link><Link to="/deals" className="text-sm font-semibold text-primary hover:underline">Back to drafts</Link></div>
    </div>;
};
export default DealDetails;

