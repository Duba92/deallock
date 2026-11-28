import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { saveDraft, updateDraft } from '@/lib/drafts';
import { validateDealDraft, type DealDraftErrors } from '@/lib/validation';
import { useWallet } from '@solana/wallet-adapter-react';
import type { DealDraft } from '@/types/deal';
import { useDealLock, getSolanaErrorMessage } from '@/hooks/useDealLock';
import { explorerTxUrl } from '@/config/solana';
import type { SubmittedDealTransaction } from '@/lib/deallock-client';
import { demoWallet } from '@/lib/demo-wallet';

const emptyDraft: DealDraft = { seller: '', title: '', description: '', amountSol: '', deadline: '' };

const CreateDeal = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { publicKey } = useWallet();
    const { createDeal } = useDealLock();
    const [draft, setDraft] = useState<DealDraft>({ ...emptyDraft, ...(location.state?.draft || {}) });
    const editingId = location.state?.savedId as string | undefined;
    const [errors, setErrors] = useState<DealDraftErrors>({});
    const [notice, setNotice] = useState('');
    const [chainError, setChainError] = useState('');
    const [creating, setCreating] = useState(false);
    const [createdTransaction, setCreatedTransaction] = useState<(SubmittedDealTransaction & { historyWarning?: string }) | null>(null);
    const [demoDealCreated, setDemoDealCreated] = useState<{ dealId: string; title: string } | null>(null);
    const update = (key: keyof DealDraft, value: string) => setDraft((current) => ({ ...current, [key]: value }));

    const isDemo = demoWallet.activeRole !== null;
    const demoIdentity = demoWallet.currentIdentity;

    const createOnChain = async () => {
        const nextErrors = validateDealDraft(draft, publicKey?.toBase58());
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length) return;
        setCreating(true);
        setChainError('');
        setCreatedTransaction(null);
        setDemoDealCreated(null);
        try {
            const transaction = await createDeal(draft);
            setCreatedTransaction(transaction);
        } catch (error) {
            setChainError(getSolanaErrorMessage(error));
        } finally {
            setCreating(false);
        }
    };

    const createDemoDeal = () => {
        const nextErrors = validateDealDraft(draft, demoIdentity?.address);
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length) return;
        try {
            const deal = demoWallet.createDeal(draft);
            setDemoDealCreated({ dealId: deal.id, title: deal.title });
            setChainError('');
        } catch (error) {
            setChainError(error instanceof Error ? error.message : 'Failed to create demo deal.');
        }
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const nextErrors = validateDealDraft(draft, isDemo ? demoIdentity?.address : publicKey?.toBase58());
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length) return;
        try {
            if (editingId) updateDraft(editingId, draft);
            else saveDraft(draft);
            setNotice('Terms prepared locally. No transaction was created or signed.');
        } catch {
            setNotice('Could not save the terms. Check browser storage settings and try again.');
        }
    };

    const field = (name: keyof DealDraft, label: string, type = 'text') => (
        <label className="block space-y-2 text-sm font-medium" key={name}>
            {label}
            <Input type={type} step={name === 'amountSol' ? 'any' : undefined} value={draft[name]} onChange={(event) => update(name, event.target.value)} aria-invalid={!!errors[name]} />
            {errors[name] && <span className="block text-xs text-destructive">{errors[name]}</span>}
        </label>
    );

    return (
        <div className="container py-12 md:py-16">
            <PageHeader
                eyebrow="Create Deal"
                title="Create an escrow deal"
                description="Enter the deal terms and create an escrow agreement. Your wallet will ask you to approve the transaction."
            />
            <p className="mt-3 text-sm text-muted-foreground">
                You can prepare deal terms locally without connecting your wallet. Prepared terms are not submitted until you create the deal.
            </p>
            {isDemo && (
                <div className="mt-4 rounded-xl border border-warning/30 bg-warning-soft p-4 text-sm text-warning">
                    <strong>Demo Mode — {demoIdentity?.label}</strong>. Creating a deal here uses simulated DEMO SOL, not real blockchain transactions.
                </div>
            )}
            <form onSubmit={submit} className="mt-8 grid max-w-2xl gap-5 rounded-xl border border-border bg-card p-6 shadow-card">
                {field('seller', 'Seller wallet address')}
                {field('title', 'Deal title')}
                <label className="block space-y-2 text-sm font-medium">What will be delivered?<Textarea value={draft.description} onChange={(event) => update('description', event.target.value)} aria-invalid={!!errors.description} />{errors.description && <span className="block text-xs text-destructive">{errors.description}</span>}</label>
                {field('amountSol', 'Agreed amount (SOL)', 'number')}
                {field('deadline', 'Delivery deadline', 'datetime-local')}
                {notice && <p role="status" className="text-sm text-muted-foreground">{notice}</p>}
                {chainError && <p role="alert" className="text-sm text-destructive">{chainError}</p>}
                {createdTransaction && (
                    <div role="status" className="space-y-2 rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950">
                        <p className="font-semibold">Deal confirmed on Solana Devnet.</p>
                        <p className="break-all">Deal address: <Link className="underline" to={`/deals/${createdTransaction.dealAddress}`}>{createdTransaction.dealAddress}</Link></p>
                        <p className="break-all">Transaction: <a className="underline" href={explorerTxUrl(createdTransaction.signature)} target="_blank" rel="noreferrer">{createdTransaction.signature}</a></p>
                        {createdTransaction.historyWarning && <p>{createdTransaction.historyWarning}</p>}
                    </div>
                )}
                {demoDealCreated && (
                    <div role="status" className="space-y-2 rounded-lg border border-warning-200 bg-warning-50 p-4 text-sm text-warning-950">
                        <p className="font-semibold">Demo deal created.</p>
                        <p className="break-all">Deal ID: <Link className="underline" to={`/deals/${demoDealCreated.dealId}`}>{demoDealCreated.dealId}</Link></p>
                        <p className="text-xs text-warning">This is a simulated demo deal. No blockchain transaction was submitted.</p>
                    </div>
                )}
                <div className="flex flex-wrap gap-3">
                    {isDemo ? (
                        <Button type="button" onClick={() => void createDemoDeal()} disabled={creating}>
                            {creating ? 'Creating…' : 'Create Demo Deal'}
                        </Button>
                    ) : (
                        <Button type="button" onClick={() => void createOnChain()} disabled={creating}>
                            {creating ? 'Waiting for wallet / Devnet…' : 'Create on Devnet'}
                        </Button>
                    )}
                    <Button type="submit" variant="outline">{editingId ? 'Update terms' : 'Save terms'}</Button>
                    <Button type="button" variant="outline" onClick={() => navigate('/deals')}>
                        View deals
                    </Button>
                </div>
            </form>
            <p className="mt-5 text-sm text-muted-foreground">Need help writing the terms? <Link className="text-primary underline" to="/assistant">Open the deal assistant</Link>.</p>
        </div>
    );
};

export default CreateDeal;
