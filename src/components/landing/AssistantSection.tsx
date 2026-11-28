import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const FIELDS: [string, string][] = [
    ['Title', 'Graphic design work'],
    ['Amount', '0.2 SOL'],
    ['Deadline', 'In 3 days'],
    ['Seller', 'Wallet from your message'],
];

export const AssistantSection = () => (
    <section className="bg-ink text-ink-foreground">
        <div className="container grid items-center gap-12 py-16 md:py-24 lg:grid-cols-2">
            <div className="space-y-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-foreground/60">
                    AI deal assistant
                </p>
                <h2 className="text-3xl font-bold leading-tight text-ink-foreground md:text-4xl">
                    Describe the deal in plain words. Review every field. Then sign.
                </h2>
                <p className="leading-relaxed text-ink-foreground/70">
                    The assistant only fills in the form for you. It never sees your private key, never signs
                    anything, and cannot move funds. Every transaction is approved by you in Phantom. If the AI
                    service is unavailable, you can always fill in the form yourself.
                </p>
                <Link
                    to="/assistant"
                    className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary-foreground px-5 text-sm font-semibold text-primary transition-opacity duration-200 ease-ui hover:opacity-90"
                >
                    Try the assistant <ArrowRight className="h-4 w-4" />
                </Link>
            </div>

            <div className="space-y-3">
                <div className="rounded-xl border border-ink-foreground/10 bg-ink-foreground/5 p-5">
                    <p className="text-xs text-ink-foreground/50">Example request</p>
                    <p className="mt-2 leading-relaxed text-ink-foreground/90">
                        "I want to hire a graphic designer for 0.2 SOL. The work must be delivered in three days. The
                        seller wallet is …"
                    </p>
                </div>
                <div className="rounded-xl bg-card p-5 text-card-foreground shadow-lift">
                    <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold">Extracted for review</p>
                        <span className="rounded-full bg-warning-soft px-2.5 py-1 text-[11px] font-medium text-warning">
                            Awaiting your approval
                        </span>
                    </div>
                    <dl className="mt-4 divide-y divide-border">
                        {FIELDS.map(([k, v]) => (
                            <div key={k} className="flex justify-between py-2.5 text-sm">
                                <dt className="text-muted-foreground">{k}</dt>
                                <dd className="font-medium">{v}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </div>
        </div>
    </section>
);
