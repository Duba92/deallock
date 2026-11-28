import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import type { DealDraft } from '@/types/deal';

const toDateTimeLocal = (date: Date): string => {
    const shifted = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
    return shifted.toISOString().slice(0, 16);
};

/**
 * Extracts deal fields from natural language, entirely in the browser.
 * This is a deterministic helper: it never touches a wallet or moves funds.
 */
const parseDealText = (text: string): Partial<DealDraft> => {
    const amount = text.match(/\b(\d+(?:\.\d{1,9})?)\s*SOL\b/i)?.[1];
    const wallet = text.match(/\b[1-9A-HJ-NP-Za-km-z]{32,44}\b/)?.[0];
    const title = text.split(/[!?.\n]/).map((part) => part.trim()).find(Boolean)?.slice(0, 64);

    let deadline = '';
    const relative = text.match(/\b(?:in\s+)?(\d+)\s*(minute|hour|day)s?\b/i);
    const dateText = text.match(/(?:by|before|deadline(?:\s+is)?|due(?:\s+on)?)\s+([^.\n]+)/i)?.[1]?.trim().replace(/,\s*$/, '');
    const relativeUnitMs = (unit: string): number => {
        const key = unit.toLowerCase();
        if (key.startsWith('minute')) return 60_000;
        if (key.startsWith('hour')) return 3_600_000;
        return 86_400_000;
    };
    if (relative) {
        deadline = toDateTimeLocal(new Date(Date.now() + Number(relative[1]) * relativeUnitMs(relative[2])));
    } else if (dateText) {
        const parsed = new Date(dateText);
        if (!Number.isNaN(parsed.getTime())) deadline = toDateTimeLocal(parsed);
    }

    return {
        ...(amount ? { amountSol: amount } : {}),
        ...(wallet ? { seller: wallet } : {}),
        ...(title ? { title } : {}),
        ...(deadline ? { deadline } : {}),
        description: text.trim().slice(0, 256),
    };
};

const FIELD_LABEL: Record<string, string> = {
    seller: 'Seller address',
    title: 'Title',
    description: 'Description',
    amountSol: 'Amount (SOL)',
    deadline: 'Deadline',
};

const AiAssistant = () => {
    const [text, setText] = useState('');
    const [draft, setDraft] = useState<Partial<DealDraft> | null>(null);

    return (
        <div className="container py-12 md:py-16">
            <PageHeader
                eyebrow="AI Deal Assistant"
                title="Turn a note into a deal"
                description="Describe the agreement in plain language. The assistant extracts the seller, amount, deadline and description for you to review before creating an on-chain deal. It never controls your wallet or moves funds."
            />
            <div className="mt-8 grid max-w-3xl gap-4">
                <label className="space-y-2 text-sm font-medium">
                    Describe the agreement
                    <Textarea
                        rows={6}
                        value={text}
                        onChange={(event) => setText(event.target.value)}
                        placeholder="Example: Pay 2 SOL for a website redesign, due in 3 days. Seller wallet: 7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU"
                    />
                </label>
                <Button className="w-fit" disabled={!text.trim()} onClick={() => setDraft(parseDealText(text))}>
                    Extract fields
                </Button>

                {draft && (
                    <section className="rounded-xl border border-border bg-card p-6">
                        <h2 className="font-bold">Review extracted details</h2>
                        <dl className="mt-4 grid gap-3 text-sm">
                            {Object.entries(draft).map(([key, value]) => (
                                <div key={key}>
                                    <dt className="font-medium">{FIELD_LABEL[key] ?? key}</dt>
                                    <dd className="mt-1 break-all text-muted-foreground">{value || 'Not found — fill it in the next step'}</dd>
                                </div>
                            ))}
                        </dl>
                        <Link
                            to="/create"
                            state={{ draft }}
                            className="mt-5 inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
                        >
                            Review in deal form
                        </Link>
                    </section>
                )}
            </div>
        </div>
    );
};

export default AiAssistant;