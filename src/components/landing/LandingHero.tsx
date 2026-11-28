import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { EscrowFlowCard } from './EscrowFlowCard';

const POINTS = [
    'Draft deal terms in this browser',
    'Review the intended escrow rules',
    'On-chain escrow awaits program deployment',
];

export const LandingHero = () => (
    <section className="relative overflow-hidden">
        <div className="bg-grid mask-fade-b pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="container relative grid items-center gap-12 py-14 md:py-20 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:py-24">
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
                className="space-y-7"
            >
                <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-card">
                    <span className="h-1.5 w-1.5 rounded-full bg-success" />
                    Solana escrow project - draft tools available
                </p>
                <h1 className="text-[2.6rem] font-extrabold leading-[1.05] tracking-[-0.03em] text-foreground sm:text-5xl lg:text-[3.6rem]">
                    Your deal terms.
                    <br />
                    <span className="text-primary">Prepared clearly before you commit.</span>
                </h1>
                <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
                    Prepare and review escrow terms before they are shared. This build saves drafts in your browser;
                    it does not yet hold SOL or send transactions because the DealLock program is not deployed.
                </p>
                <div className="flex flex-col gap-3 sm:flex-row">
                    <Link
                        to="/create"
                        className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-card transition-colors duration-200 ease-ui hover:bg-primary-hover"
                    >
                        Create a deal <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                        to="/about"
                        className="inline-flex h-12 items-center justify-center rounded-lg border border-border bg-card px-6 text-sm font-semibold text-foreground transition-colors duration-200 ease-ui hover:border-primary/40"
                    >
                        How it works
                    </Link>
                </div>
                <ul className="grid gap-2.5 pt-2 sm:grid-cols-1">
                    {POINTS.map((p) => (
                        <li key={p} className="flex items-center gap-2.5 text-sm text-foreground/80">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-success-soft">
                                <span className="h-1.5 w-1.5 rounded-full bg-success" />
                            </span>
                            {p}
                        </li>
                    ))}
                </ul>
            </motion.div>
            <EscrowFlowCard />
        </div>
    </section>
);

