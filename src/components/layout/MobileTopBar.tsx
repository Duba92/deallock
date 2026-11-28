import { Logo } from '@/components/brand/Logo';
import { WalletButton } from '@/components/wallet/WalletButton';
import { NetworkBadge } from './NetworkBadge';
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
        <WalletButton className="shrink-0" />
    </header>
);