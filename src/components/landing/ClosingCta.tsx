import { Link } from 'react-router-dom';

export const ClosingCta = () => (
    <section className="container py-16 md:py-24">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-border bg-card p-8 shadow-card md:flex-row md:items-center md:p-12">
            <div className="max-w-xl space-y-2">
                <h2 className="text-2xl font-bold md:text-3xl">Prepare your first deal draft</h2>
                <p className="text-muted-foreground">
                    Save draft terms locally. Escrow transactions will be available after the on-chain program is deployed.
                </p>
            </div>
            <div className="flex flex-wrap gap-3">
                <Link
                    to="/create"
                    className="inline-flex h-11 items-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors duration-200 ease-ui hover:bg-primary-hover"
                >
                    Create a deal
                </Link>
                <a
                    href="https://faucet.solana.com"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-11 items-center rounded-lg border border-border px-5 text-sm font-semibold text-foreground transition-colors duration-200 ease-ui hover:border-primary/40"
                >
                    Get test SOL
                </a>
            </div>
        </div>
    </section>
);

