import { Link } from 'react-router-dom';
import { Logo } from '@/components/brand/Logo';
import { NAV_ITEMS } from './navItems';

export const SiteFooter = () => (
    <footer className="border-t border-border bg-card">
        <div className="container grid gap-8 py-10 md:grid-cols-[1.4fr_1fr]">
            <div className="space-y-3">
                <Logo />
                <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                    Your money. Protected until the deal is done. Open-source escrow running on Solana Devnet.
                    Devnet SOL has no real-world value.
                </p>
            </div>
            <nav className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3" aria-label="Footer">
                {NAV_ITEMS.map((item) => (
                    <Link key={item.to} to={item.to} className="text-muted-foreground hover:text-foreground">
                        {item.label}
                    </Link>
                ))}
            </nav>
        </div>
    </footer>
);
