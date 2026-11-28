import { PageHeader } from '@/components/layout/PageHeader';
import { ESCROW_STEPS } from '@/components/landing/StepsSection';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { PROGRAM_ID, explorerAddressUrl } from '@/config/solana';

const SECURITY_RULES = [
    'Only the buyer who created a deal can release its payment.',
    'Refunds can only be sent to the original buyer wallet.',
    'A deal can be funded exactly once, with exactly the agreed amount.',
    'A deal can be settled (released or refunded) exactly once.',
    'Refunds are only possible after the on-chain deadline has passed.',
    'Every account and PDA address is checked by the program, not just by this website.',
];

const FAQ = [
    {
        q: 'Is this real money?',
        a: 'No. DealLock currently runs on Solana Devnet, a test network. Devnet SOL is free from the faucet and has no real-world value.',
    },
    {
        q: 'How do I set up Phantom for Devnet?',
        a: 'In Phantom, open Settings, then Developer Settings, and turn on Testnet Mode with Solana Devnet selected. Then request free SOL from faucet.solana.com.',
    },
    {
        q: 'Can the AI move my funds?',
        a: 'No. The assistant only turns your message into form fields. You review them, and every transaction is signed by you in Phantom. The AI never sees private keys.',
    },
    {
        q: 'What if the seller never delivers?',
        a: 'Do not release the payment. Once the deadline passes, use Refund to send the locked SOL back to your wallet.',
    },
    {
        q: 'Can the seller cancel a deal?',
        a: 'Not in this version. To keep the rules simple and safe, only the buyer can release or refund.',
    },
];

const About = () => (
    <div className="container py-12 md:py-16">
        <PageHeader
            eyebrow="About & How It Works"
            title="Escrow without a middleman"
            description="DealLock is an open-source escrow app on Solana. A small Rust program (smart contract) holds the buyer's payment and only lets it move according to fixed rules."
        />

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
                    <h2 className="text-xl font-bold text-ink-foreground">Rules enforced on-chain</h2>
                    <ul className="mt-4 space-y-3">
                        {SECURITY_RULES.map((r) => (
                            <li key={r} className="flex gap-3 text-sm leading-relaxed text-ink-foreground/80">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-success" />
                                {r}
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="rounded-xl border border-border bg-card p-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        Program on Devnet
                    </p>
                    {PROGRAM_ID ? (
                        <a
                            href={explorerAddressUrl(PROGRAM_ID)}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2 block break-all font-mono text-sm text-primary hover:underline"
                        >
                            {PROGRAM_ID}
                        </a>
                    ) : (
                        <p className="mt-2 text-sm text-muted-foreground">
                            Not deployed yet. The program address will appear here after Devnet deployment.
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
