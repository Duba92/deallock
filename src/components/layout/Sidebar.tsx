import { NavLink } from 'react-router-dom';
import { Logo } from '@/components/brand/Logo';
import { WalletButton } from '@/components/wallet/WalletButton';
import { NetworkBadge } from './NetworkBadge';
import { NAV_ITEMS } from './navItems';
import { cn } from '@/lib/utils';

/** Desktop left navigation sidebar. */
export const Sidebar = ({ className }: { className?: string }) => (
    <aside
        className={cn(
            'fixed inset-y-0 right-0 z-40 w-64 flex-col border-l border-border bg-card',
            className,
        )}
    >
        <div className="flex h-16 items-center gap-3 border-b border-border px-4">
            <Logo />
            <NetworkBadge className="ml-auto" />
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Main">
            {NAV_ITEMS.map((item) => (
                <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                        cn(
                            'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200 ease-ui',
                            isActive
                                ? 'bg-accent text-accent-foreground'
                                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                        )
                    }
                >
                    <item.icon className="h-5 w-5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                </NavLink>
            ))}
        </nav>
        <div className="space-y-2 border-t border-border p-3">
            <WalletButton className="w-full justify-center" />
        </div>
    </aside>
);