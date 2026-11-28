import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Logo } from '@/components/brand/Logo';
import { WalletButton } from '@/components/wallet/WalletButton';
import { NetworkBadge } from './NetworkBadge';
import { NAV_ITEMS } from './navItems';
import { cn } from '@/lib/utils';

const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
        'rounded-md px-3 py-2 text-sm font-medium transition-colors duration-200 ease-ui',
        isActive ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground',
    );

export const SiteHeader = () => {
    const [open, setOpen] = useState(false);

    return (
        <header className="sticky top-0 z-40 border-b border-border bg-background/95">
            <div className="container flex h-16 items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <Logo />
                    <NetworkBadge className="hidden sm:inline-flex" />
                </div>

                <nav className="hidden items-center gap-1 xl:flex" aria-label="Main">
                    {NAV_ITEMS.map((item) => (
                        <NavLink key={item.to} to={item.to} className={linkClass}>
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="flex items-center gap-2">
                    <WalletButton className="hidden sm:inline-flex" />
                    <Sheet open={open} onOpenChange={setOpen}>
                        <SheetTrigger asChild>
                            <button
                                type="button"
                                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card xl:hidden"
                                aria-label="Open menu"
                            >
                                <Menu className="h-5 w-5" />
                            </button>
                        </SheetTrigger>
                        <SheetContent side="right" className="flex w-[300px] flex-col gap-6">
                            <SheetTitle className="sr-only">Navigation</SheetTitle>
                            <div className="flex items-center gap-3 pt-2">
                                <Logo />
                                <NetworkBadge />
                            </div>
                            <nav className="flex flex-col gap-1" aria-label="Mobile">
                                {NAV_ITEMS.map((item) => (
                                    <NavLink
                                        key={item.to}
                                        to={item.to}
                                        className={linkClass}
                                        onClick={() => setOpen(false)}
                                    >
                                        {item.label}
                                    </NavLink>
                                ))}
                            </nav>
                            <WalletButton className="w-full justify-center sm:hidden" />
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    );
};
