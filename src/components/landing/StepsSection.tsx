import { motion } from 'framer-motion';

export const ESCROW_STEPS = [
    {
        ix: 'create_deal',
        title: 'Create the deal',
        body: 'The buyer will enter the seller wallet, title, description, amount and deadline. The future program will create a deal account on Solana.',
    },
    {
        ix: 'fund_deal',
        title: 'Lock the payment',
        body: 'The buyer will deposit the exact agreed amount into a program-controlled vault. A deal should be fundable once.',
    },
    {
        ix: 'release_payment',
        title: 'Release on delivery',
        body: 'When the work is delivered, the buyer should be able to approve release of SOL to the seller.',
    },
    {
        ix: 'refund_expired',
        title: 'Refund after deadline',
        body: 'If the deadline passes without a release, the buyer should be able to reclaim funds. The program must restrict refunds to the buyer.',
    },
];

export const StepsSection = () => (
    <section className="container py-16 md:py-24">
        <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Planned escrow lifecycle</p>
            <h2 className="text-3xl font-bold leading-tight md:text-4xl">The rules the future program must enforce.</h2>
        </div>
        <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ESCROW_STEPS.map((s, i) => (
                <motion.li
                    key={s.ix}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-60px' }}
                    transition={{ duration: 0.5, delay: i * 0.08, ease: [0.4, 0, 0.2, 1] }}
                    className="flex flex-col rounded-xl border border-border bg-card p-6 shadow-card"
                >
                    <span className="font-display text-4xl font-extrabold text-primary/15">{i + 1}</span>
                    <h3 className="mt-3 text-lg font-bold">{s.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                    <code className="mt-5 w-fit rounded-md bg-muted px-2 py-1 font-mono text-xs text-muted-foreground">
                        {s.ix}
                    </code>
                </motion.li>
            ))}
        </ol>
    </section>
);

