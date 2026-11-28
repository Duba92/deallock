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

const emptyDraft: DealDraft = { seller: '', title: '', description: '', amountSol: '', deadline: '' };

const CreateDeal = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { publicKey } = useWallet();
    const [draft, setDraft] = useState<DealDraft>({ ...emptyDraft, ...(location.state?.draft || {}) });
    const editingId = location.state?.savedId as string | undefined;
    const [errors, setErrors] = useState<DealDraftErrors>({});
    const [notice, setNotice] = useState('');
    const update = (key: keyof DealDraft, value: string) => setDraft((current) => ({ ...current, [key]: value }));

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const nextErrors = validateDealDraft(draft, publicKey?.toBase58());
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length) return;
        try {
            if (editingId) updateDraft(editingId, draft);
            else saveDraft(draft);
            setNotice('Draft saved in this browser. No transaction was created or signed.');
        } catch {
            setNotice('Could not save the draft. Check browser storage settings and try again.');
        }
    };

    const field = (name: keyof DealDraft, label: string, type = 'text') => (
        <label className="block space-y-2 text-sm font-medium" key={name}>
            {label}
            <Input type={type} step={name === 'amountSol' ? 'any' : undefined} value={draft[name]} onChange={(event) => update(name, event.target.value)} aria-invalid={!!errors[name]} />
            {errors[name] && <span className="block text-xs text-destructive">{errors[name]}</span>}
        </label>
    );

    return <div className="container py-12 md:py-16">
        <PageHeader eyebrow="Create Deal" title="Prepare a deal draft" description="Review the terms and save them locally. On-chain escrow is unavailable until the DealLock program is deployed." />
        <div className="mt-8 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">This app does not currently create escrow or move SOL. Saved drafts stay in this browser and are not visible to the other party.</div>
        <form onSubmit={submit} className="mt-8 grid max-w-2xl gap-5 rounded-xl border border-border bg-card p-6 shadow-card">
            {field('seller', 'Seller wallet address')}
            {field('title', 'Deal title')}
            <label className="block space-y-2 text-sm font-medium">What will be delivered?<Textarea value={draft.description} onChange={(event) => update('description', event.target.value)} aria-invalid={!!errors.description} />{errors.description && <span className="block text-xs text-destructive">{errors.description}</span>}</label>
            {field('amountSol', 'Agreed amount (SOL)', 'number')}
            {field('deadline', 'Delivery deadline', 'datetime-local')}
            {notice && <p role="status" className="text-sm text-muted-foreground">{notice}</p>}
            <div className="flex flex-wrap gap-3"><Button type="submit">{editingId ? 'Update draft' : 'Save draft'}</Button><Button type="button" variant="outline" onClick={() => navigate('/deals')}>View saved drafts</Button></div>
        </form>
        <p className="mt-5 text-sm text-muted-foreground">Need help writing the terms? <Link className="text-primary underline" to="/assistant">Open the deal assistant</Link>.</p>
    </div>;
};

export default CreateDeal;

