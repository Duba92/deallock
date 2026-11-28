import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const FIELDS: [string, string][] = [
    ['Title', 'Graphic design work'],
    ['Amount', '0.2 SOL'],
    ['Deadline', 'Add a date in the form'],
    ['Seller', 'Add a wallet address in the form'],
];

export const AssistantSection = () => (
    <section className="bg-ink text-ink-foreground">
        <div className="container grid items-center gap-12 py-16 md:py-24 lg:grid-cols-2">
            <div className="space-y-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-foreground/60">Browser deal helper</p>
                <h2 className="text-3xl font-bold leading-tight text-ink-foreground md:text-4xl">Turn a note into editable draft fields.</h2>
                <p className="leading-relaxed text-ink-foreground/70">The helper extracts basic text in your browser. It is not an AI service and does not sign or send transactions. Check every value before saving your local draft.</p>
                <Link to="/assistant" className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary-foreground px-5 text-sm font-semibold text-primary transition-opacity duration-200 ease-ui hover:opacity-90">Try the helper <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <div className="rounded-xl bg-card p-5 text-card-foreground shadow-lift">
                <p className="text-sm font-semibold">Example draft fields</p>
                <dl className="mt-4 divide-y divide-border">{FIELDS.map(([key, value]) => <div key={key} className="flex justify-between gap-4 py-2.5 text-sm"><dt className="text-muted-foreground">{key}</dt><dd className="text-right font-medium">{value}</dd></div>)}</dl>
                <p className="mt-4 text-xs text-muted-foreground">Example only. No deal or transaction is created.</p>
            </div>
        </div>
    </section>
);

