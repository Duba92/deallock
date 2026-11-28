import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export const LogoMark = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 32 32" className={cn('h-8 w-8', className)} aria-hidden="true">
        <rect width="32" height="32" rx="8" className="fill-primary" />
        <path
            d="M11 14v-3a5 5 0 0 1 10 0v3"
            fill="none"
            className="stroke-primary-foreground"
            strokeWidth="2.4"
            strokeLinecap="round"
        />
        <rect x="8" y="14" width="16" height="11" rx="2.5" className="fill-primary-foreground" />
        <path
            d="M13 19.5l2.2 2.2 4-4.2"
            fill="none"
            className="stroke-success"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);

export const Logo = ({ className }: { className?: string }) => (
    <Link to="/" className={cn('flex items-center gap-2.5', className)} aria-label="DealLock home">
        <LogoMark />
        <span className="font-display text-lg font-bold tracking-tight text-foreground">
            Deal<span className="text-primary">Lock</span>
        </span>
    </Link>
);
