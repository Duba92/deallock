import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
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
import { demoWallet } from '@/lib/demo-wallet';
import { DEMO_WALLET_ENABLED } from '@/config/solana';
import type { DealStatus } from '@/types/deal';
import { Download, Plus, Upload } from 'lucide-react';

type DisplayDeal = {
    id: string;
    title: string;
    description: string;
    amount: number; // in SOL
    seller: string;
    buyer: string;
    status: DealStatus;
    deadline: number; // ms
    address?: string;
};

const MyDeals = () => {
    const [drafts, setDrafts] = useState(getSavedDrafts);
    const [notice, setNotice] = useState('');
    const [noticeIsError, setNoticeIsError] = useState(false);
    const fileInput = useRef<HTMLInputElement>(null);
    const { deals, loading: chainLoading, error: chainError, refreshDeals, connected, publicKey } = useDealLock();
    const demoActive = demoWallet.activeRole !== null;
    const demoIdentity = demoWallet.currentIdentity;

    const demoRole = demoWallet.activeRole;
    const demoDeals = demoActive && demoRole ? demoWallet.getDealsForRole(demoRole) : [];
    const allDeals: DisplayDeal[] = demoActive
        ? demoDeals.map((d) => ({ id: d.id, title: d.title, description: d.description, amount: d.amountSol, seller: d.seller, buyer: d.buyer, status: d.status, deadline: d.deadline }))
        : deals.map((d) => ({ id: d.dealId, title: d.title, description: d.description, amount: lamportsToSol(d.amountLamports), seller: d.seller, buyer: d.buyer, status: d.status, deadline: d.deadline * 1000, address: d.address }));

    useEffect(() => {
        if (!demoActive && connected) {
            void refreshDeals();
        }
    }, [refreshDeals, demoActive, connected]);

    const remove = (id: string) => {
        try {
            deleteDraft(id);
            setNotice('');
            setNoticeIsError(false);
            setDrafts(getSavedDrafts());
        } catch {
            setNotice('Could not delete the terms. Check browser storage settings and try again.');
            setNoticeIsError(true);
        }
    };

    const exportBackup = () => {
        try {
            const backup = new Blob([createDraftBackup()], { type: 'application/json' });
            const url = URL.createObjectURL(backup);
            const link = document.createElement('a');
            link.href = url;
            link.download = `deallock-terms-${new Date().toISOString().slice(0, 10)}.json`;
            link.click();
            window.setTimeout(() => URL.revokeObjectURL(url), 0);
            setNotice('Terms backup downloaded. Terms are stored only in this browser.');
            setNoticeIsError(false);
        } catch {
            setNotice('Could not export terms. Check browser download permissions and try again.');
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
            setNotice(`${result.imported} term${result.imported === 1 ? '' : 's'} imported; ${result.skipped} invalid or duplicate term${result.skipped === 1 ? '' : 's'} skipped.`);
            setNoticeIsError(false);
        } catch (error) {
            setNotice(error instanceof Error ? error.message : 'Could not import this backup.');
            setNoticeIsError(true);
        } finally {
            event.target.value = '';
        }
    };

    const resetDemo = () => {
        demoWallet.reset();
        setNotice('Demo data reset.');
        setNoticeIsError(false);
    };

    return (
        <div className="container py-12 md:py-16">
            <PageHeader
                eyebrow="My Deals"
                title="Your deals"
                description="Live escrow accounts and prepared terms."
            />
            <div className="mt-6 flex flex-wrap gap-2">
                <Button variant="outline" onClick={exportBackup} disabled={drafts.length === 0}><Download className="mr-2 h-4 w-4" />Export backup</Button>
                <Button variant="outline" onClick={() => fileInput.current?.click()}><Upload className="mr-2 h-4 w-4" />Import backup</Button>
                <input ref={fileInput} type="file" accept="application/json,.json" className="hidden" onChange={importBackup} aria-label="Choose a DealLock backup file" />
                <Button asChild><Link to="/create"><Plus className="mr-2 h-4 w-4" />New terms</Link></Button>
                {demoActive && DEMO_WALLET_ENABLED && (
                    <Button variant="outline" size="sm" onClick={resetDemo}>
                        Reset Demo Data
                    </Button>
                )}
            </div>
            {notice && <p role={noticeIsError ? 'alert' : 'status'} className={`mt-4 text-sm ${noticeIsError ? 'text-destructive' : 'text-muted-foreground'}`}>{notice}</p>}

            <section className="mt-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display text-2xl font-bold">{demoActive ? 'Demo deals' : 'On-chain escrow deals'}</h2>
                    {!demoActive && (
                        <Button variant="outline" size="sm" onClick={() => void refreshDeals()} disabled={chainLoading}>
                            Refresh from Devnet
                        </Button>
                    )}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                    Showing deals where your {demoActive ? 'demo identity' : 'connected wallet'} is the buyer or seller.
                </p>
                {!demoActive && chainLoading && <p role="status" className="mt-4 text-sm text-muted-foreground">Loading deals from Solana Devnet…</p>}
                {!demoActive && chainError && <p role="alert" className="mt-4 text-sm text-destructive">{chainError}</p>}
                {!demoActive && !connected && <p className="mt-4 text-sm text-muted-foreground">Connect your wallet to load deals associated with your wallet.</p>}
                {!demoActive && !chainLoading && !chainError && deals.length === 0 && <p className="mt-4 text-sm text-muted-foreground">No on-chain deals found for {publicKey?.toBase58()}.</p>}
                {demoActive && demoDeals.length === 0 && <p className="mt-4 text-sm text-muted-foreground">No demo deals found for {demoIdentity?.label}.</p>}
                <div className="mt-4 grid max-w-3xl gap-4">
                    {allDeals.map((deal) => (
                        <Link key={deal.id} to={`/deals/${deal.id}`} className="block rounded-xl border border-border bg-card p-5 shadow-card transition-colors hover:border-primary/40">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <h3 className="text-lg font-bold">{deal.title}</h3>
                                    <p className="mt-1 text-sm text-muted-foreground">{demoActive ? `${deal.amount.toFixed(2)} DEMO SOL` : formatSol(deal.amount)} · {STATUS_LABEL[deal.status]}</p>
                                </div>
                                <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                                    {deal.buyer === (demoActive ? demoIdentity?.address : publicKey?.toBase58()) ? 'Buyer' : 'Seller'}
                                </span>
                            </div>
                            <p className="mt-3 break-all font-mono text-xs text-muted-foreground">{deal.address || deal.id}</p>
                            <p className="mt-2 text-sm text-muted-foreground">Deadline: {new Date(deal.deadline).toLocaleString()}</p>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="mt-12">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div><h2 className="font-display text-2xl font-bold">Prepared terms</h2><p className="mt-1 text-sm text-muted-foreground">These are locally prepared terms, not on-chain escrow accounts.</p></div>
                </div>
                <div className="mt-6 grid max-w-3xl gap-4">
                    {drafts.length ? drafts.map((draft) => (
                        <article key={draft.id} className="rounded-xl border border-border bg-card p-5 shadow-card">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                    <Link to={`/deals/${draft.id}`} className="text-lg font-bold hover:text-primary">{draft.title}</Link>
                                    <p className="mt-1 text-sm text-muted-foreground">{formatSol(Number(draft.amountSol))} - Saved {new Date(draft.savedAt).toLocaleString()}</p>
                                </div>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild><Button variant="outline" size="sm">Delete</Button></AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Delete these terms?</AlertDialogTitle>
                                            <AlertDialogDescription>This removes “{draft.title}” from this browser. This cannot be undone.</AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Keep terms</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => remove(draft.id)}>Delete terms</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>
                            <p className="mt-3 break-all text-sm">Seller: <span className="font-mono">{draft.seller}</span></p>
                            <p className="mt-2 text-sm text-muted-foreground">Deadline: {new Date(draft.deadline).toLocaleString()}</p>
                            <p className="mt-3 text-sm">{draft.description}</p>
                        </article>
                    )) : (
                        <div className="rounded-xl border border-dashed border-input p-8 text-center">
                            <p className="text-muted-foreground">No prepared terms yet.</p>
                            <Link to="/create" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">Prepare deal terms</Link>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default MyDeals;
