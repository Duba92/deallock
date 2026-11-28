import { PageHeader } from '@/components/layout/PageHeader';
import { ProgramStatusNotice } from '@/components/layout/ProgramStatusNotice';
import { ESCROW_STEPS } from '@/components/landing/StepsSection';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { PROGRAM_ID, explorerAddressUrl } from '@/config/solana';

const PROGRAM_RULES = [
    'Create, fund, release, and refund instructions require the buyer signer specified by the IDL.',
    'Delivery confirmation requires the assigned seller signer.',
    'The client only offers payment release after the fetched status is deliveryConfirmed.',
    'The client only offers funding for pending deals before their deadline.',
    'The client only offers refunds for funded deals after confirmed Devnet block time passes the deadline.',
    'These are client-side eligibility checks; the deployed program makes the final authorization decision.',
];

const FAQ = [
    {
        q: 'Is this real money?',
        a: 'Transactions are sent to Solana Devnet and require Phantom approval; they do not use mainnet SOL. The supplied IDL is used by the client, but the deployed binary has not been independently verified against the repository Rust source. Do not deposit valuable funds.',
    },
    {
        q: 'How do I set up Phantom for Devnet?',
        a: 'In Phantom, open Settings, then Developer Settings, and turn on Testnet Mode with Solana Devnet selected. Then request free SOL from faucet.solana.com.',
    },
    {
        q: 'Can the deal helper move my funds?',
        a: 'The browser helper extracts basic text into draft fields. It is not an AI service and does not sign or submit transactions.',
    },
    {
        q: 'What if the seller never delivers?',
        a: 'The client enables the buyer refund action only when the on-chain deal is funded and the confirmed Devnet block time is past its deadline. The deployed program remains the authority and may reject the transaction.',
    },
    {
        q: 'Can the seller cancel a deal?',
        a: 'Seller cancellation is not implemented. The proposed lifecycle gives the buyer release and expired-refund actions.',
    },
];

const About = () => (
    <div className="container py-12 md:py-16">
        <PageHeader
            eyebrow="About & How It Works"
            title="DealLock project status"
            description="DealLock connects Phantom to the configured Devnet escrow program using the supplied Anchor IDL. Wallet approval is required for every transaction."
        />
        <div className="mt-8">
            <ProgramStatusNotice />
        </div>

        <section className="mt-12 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
            <div>
                <h2 className="text-2xl font-bold">The deal lifecycle</h2>
                <ol className="mt-6 space-y-4">
                    {ESCROW_STEPS.map((s, i) => (
                        <li key={s.ix} className="flex gap-4 rounded-xl border border-border bg-card p-5 shadow-card">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent font-display font-bold text-accent-foreground">
                                {i + 1}
                            </span>
                            <div>
                                <h3 className="font-bold">{s.title}</h3>
                                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>

            <aside className="space-y-6">
                <div className="rounded-xl bg-ink p-6 text-ink-foreground">
                    <h2 className="text-xl font-bold text-ink-foreground">Client-side safety checks</h2>
                    <ul className="mt-4 space-y-3">
                        {PROGRAM_RULES.map((r) => (
                            <li key={r} className="flex gap-3 text-sm leading-relaxed text-ink-foreground/80">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-success" />
                                {r}
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="rounded-xl border border-border bg-card p-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        Program account on Devnet
                    </p>
                    {PROGRAM_ID ? (
                        <>
                            <a
                                href={explorerAddressUrl(PROGRAM_ID)}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-2 block break-all font-mono text-sm text-primary hover:underline"
                            >
                                {PROGRAM_ID}
                            </a>
                            <p className="mt-2 text-sm text-muted-foreground">
                                The frontend uses the supplied IDL. The local Rust source differs from the deployed program interface, so the deployed binary has not been independently verified against that source.
                            </p>
                        </>
                    ) : (
                        <p className="mt-2 text-sm text-muted-foreground">
                            No Devnet program address is configured.
                        </p>
                    )}
                </div>
            </aside>
        </section>

        <section className="mt-16 max-w-3xl">
            <h2 className="text-2xl font-bold">Questions</h2>
            <Accordion type="single" collapsible className="mt-4">
                {FAQ.map((f) => (
                    <AccordionItem key={f.q} value={f.q}>
                        <AccordionTrigger className="text-left font-semibold">{f.q}</AccordionTrigger>
                        <AccordionContent className="leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
                    </AccordionItem>
                ))}
            </Accordion>
        </section>
    </div>
);

export default About;
