import { Link, useLocation } from 'react-router-dom';
import { isNavItemActive, MOBILE_NAV_ITEMS } from './navItems';
import { cn } from '@/lib/utils';

/** Mobile bottom navigation bar. */
export const BottomNav = ({ className }: { className?: string }) => {
    const { pathname } = useLocation();

    return (
        <nav
            className={cn(
                'fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_hsl(var(--foreground)/0.06)] backdrop-blur',
                className,
            )}
            aria-label="Primary"
        >
            <ul className="grid grid-cols-5">
                {MOBILE_NAV_ITEMS.map((item) => {
                    const active = isNavItemActive(pathname, item);
                    return (
                        <li key={item.to} className="min-w-0">
                            <Link
                                to={item.to}
                                aria-label={item.label}
                                aria-current={active ? 'page' : undefined}
                                className={cn(
                                    'relative flex min-h-14 flex-col items-center justify-center gap-1 px-1 py-2 text-[10px] font-semibold transition-colors duration-200 ease-ui',
                                    active
                                        ? 'bg-accent/70 text-primary after:absolute after:top-0 after:h-0.5 after:w-8 after:rounded-full after:bg-primary'
                                        : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground',
                                )}
                            >
                                <item.icon className="h-5 w-5" aria-hidden="true" />
                                <span className="w-full truncate text-center">{item.shortLabel}</span>
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
};