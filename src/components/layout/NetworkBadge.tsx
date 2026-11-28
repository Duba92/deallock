import { cn } from '@/lib/utils';

export const NetworkBadge = ({ className }: { className?: string }) => (
    <span
        className={cn(
            'inline-flex items-center gap-1.5 rounded-full border border-warning/30 bg-warning-soft px-2.5 py-1 text-xs font-medium text-warning',
            className,
        )}
        title="DealLock runs on Solana Devnet. Devnet SOL has no real-world value."
    >
        <span className="h-1.5 w-1.5 rounded-full bg-warning" />
        Devnet
    </span>
);
