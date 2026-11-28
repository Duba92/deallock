import { Link } from 'react-router-dom';
import { PageHeader } from './PageHeader';

interface PhasePendingProps {
    eyebrow: string;
    title: string;
    description: string;
    phase: string;
    planned: string[];
}

/**
 * Honest placeholder for pages whose functionality depends on a later build phase.
 * Nothing here simulates blockchain data.
 */
export const PhasePending = ({ eyebrow, title, description, phase, planned }: PhasePendingProps) => (
    <div className="container py-12 md:py-16">
        <PageHeader eyebrow={eyebrow} title={title} description={description} />
        <div className="mt-10 grid gap-6 md:grid-cols-[1fr_320px]">
            <div className="rounded-xl border border-dashed border-input bg-card p-6 md:p-8">
                <p className="text-sm font-semibold text-foreground">What this page will do</p>
                <ul className="mt-4 space-y-3">
                    {planned.map((item) => (
                        <li key={item} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/60" />
                            {item}
                        </li>
                    ))}
                </ul>
            </div>
            <aside className="h-fit rounded-xl bg-accent p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent-foreground">Build status</p>
                <p className="mt-2 font-display text-xl font-bold text-accent-foreground">{phase}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    This feature needs a deployed Anchor program and a connected client implementation before it can show live data.
                </p>
                <Link to="/about" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">
                    See how DealLock works â†’
                </Link>
            </aside>
        </div>
    </div>
);

