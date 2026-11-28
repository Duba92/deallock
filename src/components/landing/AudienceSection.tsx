const AUDIENCES = [
    {
        title: 'Freelancers',
        body: 'Designers, developers and writers can see the client has already locked the payment before they start work.',
    },
    {
        title: 'Digital service providers',
        body: 'Agree on scope, price and deadline once. Payment follows the agreement and does not depend on trust alone.',
    },
    {
        title: 'Small online businesses',
        body: 'Sell to customers you have never met. Buyers pay with less risk, and sellers can see the funds are real.',
    },
];

export const AudienceSection = () => (
    <section className="border-y border-border bg-card">
        <div className="container grid gap-10 py-16 md:py-20 lg:grid-cols-[0.9fr_1.6fr] lg:gap-16">
            <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">The trust gap</p>
                <h2 className="text-3xl font-bold leading-tight md:text-4xl">
                    Online deals fail when one side has to go first.
                </h2>
                <p className="leading-relaxed text-muted-foreground">
                    Buyers worry about paying for work that never arrives. Sellers worry about delivering and never
                    getting paid. DealLock lets both sides start without that risk. It is built for creators and
                    businesses in Ethiopia and other markets where cross-border payment protection is hard to get.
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
