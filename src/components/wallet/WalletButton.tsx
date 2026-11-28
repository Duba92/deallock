import { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { Copy, ExternalLink, LogOut, Wallet, Sparkles } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { useSolBalance } from '@/hooks/useSolBalance';
import { demoWallet } from '@/lib/demo-wallet';
import { DEMO_WALLET_ENABLED } from '@/config/solana';
import { explorerAddressUrl } from '@/config/solana';
import { formatSol, shortenAddress } from '@/lib/format';
import { cn } from '@/lib/utils';
import { NetworkBadge } from '@/components/layout/NetworkBadge';
import { WalletSelectModal } from '@/components/wallet/WalletSelectModal';

/** Universal connect button supporting real wallets and the Temporary Demo Wallet. */
export const WalletButton = ({ className }: { className?: string }) => {
    const { publicKey, connected, connecting, disconnect } = useWallet();
    const { balance, loading: balanceLoading, error: balanceError } = useSolBalance();
    const { toast } = useToast();
    const [pickerOpen, setPickerOpen] = useState(false);

    const demoConnected = demoWallet.activeRole !== null;
    const demoIdentity = demoWallet.currentIdentity;
    const demoBalance = demoWallet.getCurrentBalance();
    const demoAddress = demoWallet.getCurrentAddress();

    const isDemo = demoConnected && !!demoIdentity;

    if (!connected && !demoConnected) {
        return (
            <>
                <button
                    type="button"
                    onClick={() => setPickerOpen(true)}
                    disabled={connecting}
                    className={cn(
                        'inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-card transition-colors duration-200 ease-ui hover:bg-primary-hover disabled:opacity-70',
                        className,
                    )}
                >
                    <Wallet className="h-4 w-4" />
                    {connecting ? 'Connecting…' : 'Connect Wallet'}
                </button>
                <WalletSelectModal open={pickerOpen} onOpenChange={setPickerOpen} />
            </>
        );
    }

    if (isDemo && demoAddress) {
        return (
            <>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            type="button"
                            className={cn(
                                'inline-flex h-10 items-center gap-2.5 rounded-lg border border-border bg-card pl-3 pr-1.5 text-sm shadow-card transition-colors duration-200 ease-ui hover:border-warning/30',
                                className,
                            )}
                        >
                            <Sparkles className="h-4 w-4 text-warning" />
                            <span className="font-medium tabular-nums text-foreground" aria-live="polite">
                                {demoBalance === null ? 'Loading…' : formatSol(demoBalance, 2)} DEMO
                            </span>
                            <span className="rounded-md bg-warning/10 px-2 py-1 font-mono text-xs text-warning">
                                {shortenAddress(demoAddress)}
                            </span>
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-72">
                        <DropdownMenuLabel className="space-y-1.5">
                            <span className="flex items-center gap-1 text-xs font-semibold text-warning">
                                <span className="h-1.5 w-1.5 rounded-full bg-warning" />
                                Temporary Demo Wallet
                            </span>
                            <span className="block break-all font-mono text-xs text-muted-foreground">{demoAddress}</span>
                            <p className="text-[10px] text-muted-foreground">
                                Virtual DEMO SOL — not real blockchain funds
                            </p>
                        </DropdownMenuLabel>
                        {demoBalance !== null && demoIdentity && (
                            <DropdownMenuItem onClick={() => demoWallet.clearRole()} className="text-destructive focus:text-destructive">
                                <LogOut className="mr-2 h-4 w-4" /> Switch to Real Wallet
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => setPickerOpen(true)}>
                            <Wallet className="mr-2 h-4 w-4" /> Connect Real Wallet
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                <WalletSelectModal open={pickerOpen} onOpenChange={setPickerOpen} />
            </>
        );
    }

    const address = publicKey?.toBase58();

    const copyAddress = async () => {
        if (!address) return;
        try {
            await navigator.clipboard.writeText(address);
            toast({ title: 'Address copied', description: shortenAddress(address, 6) });
        } catch {
            toast({
                title: 'Could not copy address',
                description: 'Allow clipboard access or copy the address manually.',
                variant: 'destructive',
            });
        }
    };

    const disconnectWallet = async () => {
        try {
            await disconnect();
        } catch {
            toast({
                title: 'Could not disconnect wallet',
                description: 'Please retry disconnecting your wallet.',
                variant: 'destructive',
            });
        }
    };

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button
                        type="button"
                        className={cn(
                            'inline-flex h-10 items-center gap-2.5 rounded-lg border border-border bg-card pl-3 pr-1.5 text-sm shadow-card transition-colors duration-200 ease-ui hover:border-primary/30',
                            className,
                        )}
                    >
                        <span className="font-medium tabular-nums text-foreground" aria-live="polite">
                            {balanceLoading ? 'Loading…' : balance === null ? 'Balance unavailable' : formatSol(balance, 3)}
                        </span>
                        <span className="rounded-md bg-accent px-2 py-1 font-mono text-xs text-accent-foreground">
                            {shortenAddress(address!)}
                        </span>
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                    <DropdownMenuLabel className="space-y-1.5">
                        <NetworkBadge className="w-fit" />
                        <span className="block break-all font-mono text-xs text-muted-foreground">{address}</span>
                    </DropdownMenuLabel>
                    {balanceError && (
                        <p role="alert" className="px-2 py-1 text-xs text-destructive">
                            {balanceError}
                        </p>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={copyAddress}>
                        <Copy className="mr-2 h-4 w-4" /> Copy address
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                        <a href={explorerAddressUrl(address!)} target="_blank" rel="noreferrer">
                            <ExternalLink className="mr-2 h-4 w-4" /> View on Explorer
                        </a>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setPickerOpen(true)}>
                        <Wallet className="mr-2 h-4 w-4" /> Switch wallet
                    </DropdownMenuItem>
                    {DEMO_WALLET_ENABLED && (
                        <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => setPickerOpen(true)}>
                                <Sparkles className="mr-2 h-4 w-4 text-warning" /> Open Demo Wallet
                            </DropdownMenuItem>
                        </>
                    )}
                    <DropdownMenuItem onClick={() => void disconnectWallet()} className="text-destructive focus:text-destructive">
                        <LogOut className="mr-2 h-4 w-4" /> Disconnect
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            <WalletSelectModal open={pickerOpen} onOpenChange={setPickerOpen} />
        </>
    );
};
