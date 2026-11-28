import { Link } from 'react-router-dom';
import { Logo } from '@/components/brand/Logo';
import { WalletButton } from '@/components/wallet/WalletButton';
import { NetworkBadge } from './NetworkBadge';
import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Compact top bar shown only on mobile (sidebar is used on desktop). */
export const MobileTopBar = ({ className }: { className?: string }) => (
    <header
        className={cn(
            'sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-border bg-background/95 px-4 backdrop-blur',
            className,
        )}
    >
        <div className="flex min-w-0 items-center gap-2">
            <Logo />
            <NetworkBadge className="hidden sm:inline-flex" />
        </div>
        <div className="flex items-center gap-2">
            <Link to="/assistant" className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground" aria-label="AI Deal Assistant">
                <Sparkles className="h-5 w-5" />
            </Link>
            <WalletButton className="shrink-0" />
        </div>
    </header>
);