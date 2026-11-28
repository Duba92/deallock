import { motion } from 'framer-motion';

export const ESCROW_STEPS = [
    {
        ix: 'create_deal',
        title: 'Create the deal',
        body: 'The buyer enters the seller wallet, scope, amount, and deadline, then approves deal creation in Phantom.',
    },
    {
        ix: 'fund_deal',
        title: 'Lock the payment',
        body: 'The buyer approves funding for a pending deal before its deadline. The program validates the escrow transfer.',
    },
    {
        ix: 'confirm_delivery',
        title: 'Confirm delivery',
        body: 'The assigned seller signs a delivery confirmation before the deadline.',
    },
    {
        ix: 'release_payment',
        title: 'Release payment',
        body: 'After delivery confirmation, the buyer can approve payment release to the seller.',
    },
    {
        ix: 'refund_expired',
        title: 'Refund after deadline',
        body: 'For a funded deal past its deadline, the buyer can request a refund. The program validates the final action.',
    },
];

export const StepsSection = () => (
    <section className="container py-16 md:py-24">
        <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Devnet escrow lifecycle</p>
            <h2 className="text-3xl font-bold leading-tight md:text-4xl">A clear, signer-authorized deal flow.</h2>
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
