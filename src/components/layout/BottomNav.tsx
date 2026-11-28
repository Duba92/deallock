import { NavLink } from 'react-router-dom';
import { MOBILE_NAV_ITEMS } from './navItems';
import { cn } from '@/lib/utils';

/** Mobile bottom navigation bar. */
export const BottomNav = ({ className }: { className?: string }) => (
    <nav
        className={cn(
            'fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur',
            className,
        )}
        aria-label="Primary"
    >
        <ul className="grid grid-cols-5">
            {MOBILE_NAV_ITEMS.map((item) => (
                <li key={item.to} className="min-w-0">
                    <NavLink
                        to={item.to}
                        className={({ isActive }) =>
                            cn(
                                'flex flex-col items-center gap-1 px-1 py-2 text-[10px] font-medium transition-colors duration-200 ease-ui',
                                isActive ? 'text-primary' : 'text-muted-foreground',
                            )
                        }
                    >
                        <item.icon className="h-5 w-5" />
                        <span className="w-full truncate text-center">{item.shortLabel}</span>
                    </NavLink>
                </li>
            ))}
        </ul>
    </nav>
);