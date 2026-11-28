const AUDIENCES = [
    {
        title: 'Freelancers',
        body: 'Write down the scope, amount and deadline, then create a Devnet escrow deal with Phantom.',
    },
    {
        title: 'Digital service providers',
        body: 'Keep deal terms clear and track the confirmed Devnet status and transactions.',
    },
    {
        title: 'Small online businesses',
        body: 'Explore a transparent buyer/seller flow using Solana Devnet test tokens.',
    },
];

export const AudienceSection = () => (
    <section className="border-y border-border bg-card">
        <div className="container grid gap-10 py-16 md:py-20 lg:grid-cols-[0.9fr_1.6fr] lg:gap-16">
            <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Who DealLock is for</p>
                <h2 className="text-3xl font-bold leading-tight md:text-4xl">
                    Make the terms clear before work starts.
                </h2>
                <p className="leading-relaxed text-muted-foreground">
                    DealLock helps buyers and sellers create clear terms and try escrow transactions on Solana Devnet.
                    Devnet is for testing only; DealLock is intended for
                    creators and businesses in Ethiopia and other markets where cross-border payment protection is hard to get.
                </p>
            </div>
            <div className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-3">
                {AUDIENCES.map((a, i) => (
                    <div key={a.title} className="flex flex-col gap-3 bg-card p-6">
                        <span className="font-mono text-xs text-muted-foreground">0{i + 1}</span>
                        <h3 className="text-lg font-bold">{a.title}</h3>
                        <p className="text-sm leading-relaxed text-muted-foreground">{a.body}</p>
                    </div>
                ))}
            </div>
        </div>
    </section>
);
