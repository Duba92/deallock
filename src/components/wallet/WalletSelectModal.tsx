import { useEffect, useState } from 'react';
import { useWallet, type Wallet } from '@solana/wallet-adapter-react';
import { WalletReadyState } from '@solana/wallet-adapter-base';
import { Check, Download, Loader2, Wallet as WalletIcon, Sparkles } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { demoWallet } from '@/lib/demo-wallet';
import { DEMO_WALLET_ENABLED } from '@/config/solana';

/** Popular Solana wallets to offer when nothing is detected yet. */
const POPULAR_WALLETS = [
    { name: 'Phantom', url: 'https://phantom.app/', color: 'from-indigo-500 to-purple-500' },
    { name: 'Solflare', url: 'https://solflare.com/', color: 'from-emerald-500 to-teal-500' },
    { name: 'Backpack', url: 'https://backpack.app/', color: 'from-rose-500 to-orange-500' },
    { name: 'Glow', url: 'https://glow.app/', color: 'from-amber-400 to-pink-500' },
] as const;

const walletErrorMessage = (error: unknown): string => {
    const message = error instanceof Error ? error.message : String(error);
    if (/reject|denied|declin|cancel/i.test(message)) {
        return 'Connection was rejected in your wallet. No account was connected.';
    }
    if (/not ready|not installed|not detected|not found/i.test(message)) {
        return 'That wallet is not available yet. Install it, refresh, or choose another wallet.';
    }
    return message || 'Could not connect to that wallet. Please try again.';
};

type WalletSelectModalProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

/** Clean wallet picker with demo wallet option for testing. */
export const WalletSelectModal = ({ open, onOpenChange }: WalletSelectModalProps) => {
    const { wallets, wallet, select, connect, connecting } = useWallet();
    const [pending, setPending] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Connect only once the chosen wallet is the active selection.
    useEffect(() => {
        if (!pending) return;
        if (!wallet || wallet.adapter.name !== pending) return;
        if (wallet.adapter.connected) {
            setPending(null);
            onOpenChange(false);
            return;
        }
        if (connecting) return;
        let cancelled = false;
        connect().catch((cause) => {
            if (cancelled) return;
            setError(walletErrorMessage(cause));
            setPending(null);
        });
        return () => {
            cancelled = true;
        };
    }, [pending, connecting, connect, wallet, onOpenChange]);

    // Reset transient state whenever the picker is (re)opened.
    useEffect(() => {
        if (open) {
            setError(null);
            setPending(null);
        }
    }, [open]);

    const connectDemoRole = (role: 'buyer' | 'seller') => {
        if (connecting) return;
        setError(null);
        demoWallet.setRole(role);
        onOpenChange(false);
    };

    const detected = wallets.filter(
        (entry) =>
            entry.readyState === WalletReadyState.Installed ||
            entry.readyState === WalletReadyState.Loadable,
    );
    const detectedNames = new Set(detected.map((entry) => entry.adapter.name.toLowerCase()));
    const installable = POPULAR_WALLETS.filter((entry) => !detectedNames.has(entry.name.toLowerCase()));

    const choose = (entry: Wallet) => {
        if (connecting) return;
        setError(null);
        select(entry.adapter.name);
        setPending(entry.adapter.name);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Connect a wallet</DialogTitle>
                    <DialogDescription>
                        Choose a wallet to use with DealLock. Real wallets connect to Solana Devnet.
                        The Temporary Demo Wallet lets you test the full escrow flow without installing anything.
                    </DialogDescription>
                </DialogHeader>

                {error && (
                    <p
                        role="alert"
                        className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
                    >
                        {error}
                    </p>
                )}

                {/* Prominent demo wallet option */}
                {DEMO_WALLET_ENABLED && (
                    <section
                        className="rounded-xl border border-warning/30 bg-warning-soft p-4 mb-4 transition-colors hover:border-warning/50"
                    >
                        <DialogDescription className="text-sm mb-3">
                            Temporary Demo Wallet (no installation required)
                        </DialogDescription>
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={() => connectDemoRole('buyer')}
                                disabled={connecting}
                                className={cn(
                                    'flex flex-col items-center justify-center gap-2 rounded-lg border border-border bg-card p-3 text-left transition-colors hover:border-warning/50 disabled:opacity-70',
                                    pending === 'buyer' && 'border-warning bg-warning/20',
                                )}
                            >
                                <Sparkles className="h-5 w-5 text-warning" />
                                <span className="text-xs font-medium text-foreground">Buyer Demo</span>
                                <span className="text-[10px] text-muted-foreground">100.00 DEMO SOL</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => connectDemoRole('seller')}
                                disabled={connecting}
                                className={cn(
                                    'flex flex-col items-center justify-center gap-2 rounded-lg border border-border bg-card p-3 text-left transition-colors hover:border-warning/50 disabled:opacity-70',
                                    pending === 'seller' && 'border-warning bg-warning/20',
                                )}
                            >
                                <Sparkles className="h-5 w-5 text-warning" />
                                <span className="text-xs font-medium text-foreground">Seller Demo</span>
                                <span className="text-[10px] text-muted-foreground">100.00 DEMO SOL</span>
                            </button>
                        </div>
                        <p className="mt-2 text-[11px] leading-relaxed text-warning">
                            Virtual DEMO SOL — not real blockchain funds. Demo data is stored in this
                            browser only.
                        </p>
                    </section>
                )}

                <div className="space-y-2">
                    {detected.length > 0 ? (
                        detected.map((entry) => {
                            const name = entry.adapter.name;
                            const isPending = pending === name;
                            return (
                                <button
                                    key={name}
                                    type="button"
                                    onClick={() => choose(entry)}
                                    disabled={connecting}
                                    className={cn(
                                        'flex w-full items-center gap-3 rounded-xl border border-border bg-card p-3 text-left transition-colors duration-200 ease-ui hover:border-primary/40 disabled:opacity-70',
                                        isPending && 'border-primary/60',
                                    )}
                                >
                                    {entry.adapter.icon ? (
                                        <img
                                            src={entry.adapter.icon}
                                            alt=""
                                            className="h-8 w-8 rounded-md"
                                        />
                                    ) : (
                                        <span className="flex h-8 w-8 items-center justify-center rounded-md bg-accent text-accent-foreground">
                                            <WalletIcon className="h-4 w-4" />
                                        </span>
                                    )}
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-sm font-medium">{name}</span>
                                        <span className="block text-xs text-muted-foreground">
                                            {isPending
                                                ? 'Connecting…'
                                                : entry.readyState === WalletReadyState.Loadable
                                                  ? 'No install needed'
                                                  : 'Detected'}
                                        </span>
                                    </span>
                                    {isPending || connecting ? (
                                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                    ) : (
                                        <Check className="h-4 w-4 text-success" />
                                    )}
                                </button>
                            );
                        })
                    ) : (
                        <div className="rounded-xl border border-dashed border-border bg-muted/30 p-4 text-center text-sm text-muted-foreground">
                            No Solana wallet detected yet. Install one below, then refresh this
                            page.
                        </div>
                    )}
                </div>

                {installable.length > 0 && (
                    <div className="space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                            Don&apos;t have a wallet?
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                            {installable.map((entry) => (
                                <a
                                    key={entry.name}
                                    href={entry.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center gap-2 rounded-xl border border-border bg-card p-3 text-sm transition-colors duration-200 ease-ui hover:border-primary/40"
                                >
                                    <span
                                        className={cn(
                                            'flex h-8 w-8 items-center justify-center rounded-md bg-gradient-to-br text-white',
                                            entry.color,
                                        )}
                                    >
                                        <Download className="h-4 w-4" />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate font-medium">{entry.name}</span>
                                        <span className="block text-xs text-muted-foreground">Install</span>
                                    </span>
                                </a>
                            ))}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Install a wallet, refresh, and click Connect Wallet again. On mobile,
                            you can also approve the connection inside your wallet app.
                        </p>
                    </div>
                )}

                <p className="text-[11px] leading-relaxed text-muted-foreground">
                    The Temporary Wallet is generated and stored only in this browser for Devnet
                    testing. It never asks for or displays your keys or seed phrase.
                </p>
            </DialogContent>
        </Dialog>
    );
};
