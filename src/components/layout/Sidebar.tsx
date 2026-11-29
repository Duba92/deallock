
import { Link, useLocation } from 'react-router-dom';
import { Logo } from '@/components/brand/Logo';
import { WalletButton } from '@/components/wallet/WalletButton';
import { NetworkBadge } from './NetworkBadge';
import { isNavItemActive, NAV_ITEMS } from './navItems';
import { cn } from '@/lib/utils';

/** Desktop right-side navigation sidebar. */
export const Sidebar = ({ className }: { className?: string }) => {
    const { pathname } = useLocation();

    return (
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

            <nav
                className="flex-1 space-y-1 overflow-y-auto p-3"
                aria-label="Main"
            >
                {NAV_ITEMS.map((item) => {
                    const active = isNavItemActive(pathname, item);

                    return (
                        <Link
                            key={item.to}
                            to={item.to}
                            aria-current={active ? 'page' : undefined}
                            className={cn(
                                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200 ease-ui',
                                active
                                    ? 'bg-accent text-accent-foreground'
                                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                            )}
                        >
                            <item.icon
                                className="h-5 w-5 shrink-0"
                                aria-hidden="true"
                            />
                            <span className="truncate">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="space-y-2 border-t border-border p-3">
                <WalletButton className="w-full justify-center" />
            </div>
        </aside>
    );
};
