import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import type { DealDraft } from '@/types/deal';

const parseDealText = (text: string): Partial<DealDraft> => {
    const amount = text.match(/\b(\d+(?:\.\d{1,9})?)\s*SOL\b/i)?.[1];
    const wallet = text.match(/\b[1-9A-HJ-NP-Za-km-z]{32,44}\b/)?.[0];
    const title = text.split(/[!?.\n]/).map((part) => part.trim()).find(Boolean)?.slice(0, 64);
    const deadlineMatch = text.match(/(?:by|before|deadline(?: is)?|due)\s+([^.\n]+)/i);
    let deadline = '';
    if (deadlineMatch) {
        const dateText = deadlineMatch[1].trim().replace(/,\s*$/, '');
        const relative = dateText.match(/^(?:in\s+)?(\d+)\s+days?$/i);
        const parsed = relative ? new Date(Date.now() + Number(relative[1]) * 86_400_000) : new Date(dateText);
        if (!Number.isNaN(parsed.getTime())) {
            parsed.setMinutes(parsed.getMinutes() - parsed.getTimezoneOffset());
            deadline = parsed.toISOString().slice(0, 16);
        }
    }
    return { ...(amount ? { amountSol: amount } : {}), ...(wallet ? { seller: wallet } : {}), ...(title ? { title } : {}), ...(deadline ? { deadline } : {}), description: text.trim().slice(0, 256) };
};

const AiAssistant = () => {
    const [text, setText] = useState('');
    const [draft, setDraft] = useState<Partial<DealDraft> | null>(null);
    return <div className="container py-12 md:py-16"><PageHeader eyebrow="Deal Assistant" title="Turn a note into deal fields" description="A private, browser-only helper extracts a few details from your text. Review every field before saving; this is not an AI service." />
        <div className="mt-8 grid max-w-3xl gap-4"><label className="space-y-2 text-sm font-medium">Describe the agreement<Textarea rows={6} value={text} onChange={(event) => setText(event.target.value)} placeholder="Example: Pay 2 SOL for a website redesign, due by December 20, 2026. Seller wallet: ..." /></label>
            <Button className="w-fit" disabled={!text.trim()} onClick={() => setDraft(parseDealText(text))}>Extract fields</Button>
            {draft && <section className="rounded-xl border border-border bg-card p-6"><h2 className="font-bold">Extracted details</h2><dl className="mt-4 grid gap-3 text-sm">{Object.entries(draft).map(([key, value]) => <div key={key}><dt className="font-medium capitalize">{key.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`)}</dt><dd className="mt-1 break-all text-muted-foreground">{value || 'Not found'}</dd></div>)}</dl><Link to="/create" state={{ draft }} className="mt-5 inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Review in deal form</Link></section>}
        </div>
    </div>;
};
export default AiAssistant;

