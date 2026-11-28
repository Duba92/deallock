import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { ProgramStatusNotice } from '@/components/layout/ProgramStatusNotice';
import { Button } from '@/components/ui/button';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { deleteDraft, getSavedDrafts, createDraftBackup, importDraftBackup } from '@/lib/drafts';
import { formatSol, lamportsToSol, STATUS_LABEL } from '@/lib/format';
import { useDealLock } from '@/hooks/useDealLock';
import { Download, Plus, Upload } from 'lucide-react';

const MyDeals = () => {
    const [drafts, setDrafts] = useState(getSavedDrafts);
    const [notice, setNotice] = useState('');
    const [noticeIsError, setNoticeIsError] = useState(false);
    const fileInput = useRef<HTMLInputElement>(null);
    const { deals, loading: chainLoading, error: chainError, refreshDeals, connected, publicKey } = useDealLock();

    useEffect(() => {
        void refreshDeals();
    }, [refreshDeals]);

    const remove = (id: string) => {
        try {
            deleteDraft(id);
            setNotice('');
            setNoticeIsError(false);
            setDrafts(getSavedDrafts());
        } catch {
            setNotice('Could not delete the draft. Check browser storage settings and try again.');
            setNoticeIsError(true);
        }
    };

    const exportBackup = () => {
        try {
            const backup = new Blob([createDraftBackup()], { type: 'application/json' });
            const url = URL.createObjectURL(backup);
            const link = document.createElement('a');
            link.href = url;
            link.download = `deallock-drafts-${new Date().toISOString().slice(0, 10)}.json`;
            link.click();
            window.setTimeout(() => URL.revokeObjectURL(url), 0);
            setNotice('Draft backup downloaded. Keep it somewhere safe; drafts are stored only in this browser.');
            setNoticeIsError(false);
        } catch {
            setNotice('Could not export drafts. Check browser download permissions and try again.');
            setNoticeIsError(true);
        }
    };

    const importBackup = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        try {
            if (file.size > 5 * 1024 * 1024) throw new Error('Backup file is too large. Choose a file under 5 MB.');
            const result = importDraftBackup(await file.text());
            setDrafts(getSavedDrafts());
            setNotice(`${result.imported} draft${result.imported === 1 ? '' : 's'} imported; ${result.skipped} invalid or duplicate draft${result.skipped === 1 ? '' : 's'} skipped.`);
            setNoticeIsError(false);
        } catch (error) {
            setNotice(error instanceof Error ? error.message : 'Could not import this backup.');
            setNoticeIsError(true);
        } finally {
            event.target.value = '';
        }
    };

    return <div className="container py-12 md:py-16">
        <PageHeader
            eyebrow="My Deals"
            title="Your deals"
            description="Live escrow accounts are loaded from Devnet. Local drafts remain separate and are only stored in this browser."
        />
        <div className="mt-6 flex flex-wrap gap-2">
            <Button variant="outline" onClick={exportBackup} disabled={drafts.length === 0}><Download className="mr-2 h-4 w-4" />Export backup</Button>
            <Button variant="outline" onClick={() => fileInput.current?.click()}><Upload className="mr-2 h-4 w-4" />Import backup</Button>
            <input ref={fileInput} type="file" accept="application/json,.json" className="hidden" onChange={importBackup} aria-label="Choose a DealLock backup file" />
            <Button asChild><Link to="/create"><Plus className="mr-2 h-4 w-4" />New draft</Link></Button>
        </div>
        <div className="mt-8">
            <ProgramStatusNotice />
        </div>
        {notice && <p role={noticeIsError ? 'alert' : 'status'} className={`mt-4 text-sm ${noticeIsError ? 'text-destructive' : 'text-muted-foreground'}`}>{notice}</p>}
        <section className="mt-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold">On-chain escrow deals</h2>
                <Button variant="outline" size="sm" onClick={() => void refreshDeals()} disabled={chainLoading}>Refresh from Devnet</Button>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">Showing deals where your connected wallet is the buyer or seller.</p>
            {chainLoading && <p role="status" className="mt-4 text-sm text-muted-foreground">Loading deals from Solana Devnet…</p>}
            {chainError && <p role="alert" className="mt-4 text-sm text-destructive">{chainError}</p>}
            {!connected && <p className="mt-4 text-sm text-muted-foreground">Connect Phantom to load deals associated with your wallet.</p>}
            {connected && !chainLoading && !chainError && deals.length === 0 && <p className="mt-4 text-sm text-muted-foreground">No on-chain deals found for {publicKey?.toBase58()}.</p>}
            <div className="mt-4 grid max-w-3xl gap-4">{deals.map((deal) => <Link key={deal.address} to={`/deals/${deal.address}`} className="block rounded-xl border border-border bg-card p-5 shadow-card transition-colors hover:border-primary/40">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div><h3 className="text-lg font-bold">{deal.title}</h3><p className="mt-1 text-sm text-muted-foreground">{formatSol(lamportsToSol(deal.amountLamports))} · {STATUS_LABEL[deal.status]}</p></div>
                    <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">{deal.buyer === publicKey?.toBase58() ? 'Buyer' : 'Seller'}</span>
                </div>
                <p className="mt-3 break-all font-mono text-xs text-muted-foreground">{deal.address}</p>
                <p className="mt-2 text-sm text-muted-foreground">Deadline: {new Date(deal.deadline * 1000).toLocaleString()}</p>
            </Link>)}</div>
        </section>
        <section className="mt-12">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div><h2 className="font-display text-2xl font-bold">Saved drafts</h2><p className="mt-1 text-sm text-muted-foreground">These are not on-chain escrow accounts.</p></div>
            </div>
        <div className="mt-6 grid max-w-3xl gap-4">{drafts.length ? drafts.map((draft) => <article key={draft.id} className="rounded-xl border border-border bg-card p-5 shadow-card">
            <div className="flex flex-wrap items-start justify-between gap-4"><div><Link to={`/deals/${draft.id}`} className="text-lg font-bold hover:text-primary">{draft.title}</Link><p className="mt-1 text-sm text-muted-foreground">{formatSol(Number(draft.amountSol))} - Saved {new Date(draft.savedAt).toLocaleString()}</p></div>
                <AlertDialog>
                    <AlertDialogTrigger asChild><Button variant="outline" size="sm">Delete</Button></AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Delete this draft?</AlertDialogTitle>
                            <AlertDialogDescription>This removes “{draft.title}” from this browser. This cannot be undone.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Keep draft</AlertDialogCancel>
                            <AlertDialogAction onClick={() => remove(draft.id)}>Delete draft</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
            <p className="mt-3 break-all text-sm">Seller: <span className="font-mono">{draft.seller}</span></p><p className="mt-2 text-sm text-muted-foreground">Deadline: {new Date(draft.deadline).toLocaleString()}</p><p className="mt-3 text-sm">{draft.description}</p>
        </article>) : <div className="rounded-xl border border-dashed border-input p-8 text-center"><p className="text-muted-foreground">No drafts saved yet.</p><Link to="/create" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">Prepare a deal draft</Link></div>}</div>
        </section>
    </div>;
};
export default MyDeals;
