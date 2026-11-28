import { useWallet } from '@solana/wallet-adapter-react';
import { ExternalLink } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { NetworkBadge } from '@/components/layout/NetworkBadge';
import { WalletButton } from '@/components/wallet/WalletButton';
import { PROGRAM_ID, RPC_ENDPOINT, explorerAddressUrl } from '@/config/solana';
import { shortenAddress } from '@/lib/format';

const Settings = () => {
    const { publicKey, connected } = useWallet();

    return (
        <div className="container py-12 md:py-16">
            <PageHeader
                eyebrow="Settings"
                title="Wallet & network"
                description="Connection, network, and program details for this DealLock build."
            />
            <div className="mt-8 grid max-w-3xl gap-6">
                <section className="rounded-xl border border-border bg-card p-6">
                    <h2 className="font-display text-xl font-bold">Wallet</h2>
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                        <WalletButton />
                        {connected && publicKey && (
                            <span className="font-mono text-xs text-muted-foreground">
                                {shortenAddress(publicKey.toBase58(), 6)}
                            </span>
                        )}
                    </div>
                    <p className="mt-3 text-sm text-muted-foreground">
                        Connect any Solana Wallet Standard wallet, or use the built-in Temporary
                        wallet for instant access. Keys and seed phrases are never requested or
                        shown.
                    </p>
                </section>

                <section className="rounded-xl border border-border bg-card p-6">
                    <h2 className="font-display text-xl font-bold">Network</h2>
                    <dl className="mt-4 grid gap-3 text-sm">
                        <div className="flex items-center justify-between gap-3">
                            <dt className="text-muted-foreground">Cluster</dt>
                            <dd><NetworkBadge /></dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">RPC endpoint</dt>
                            <dd className="mt-1 break-all font-mono text-xs">{RPC_ENDPOINT}</dd>
                        </div>
                    </dl>
                    <p className="mt-3 text-sm text-muted-foreground">
                        DealLock is fixed to Solana Devnet for testing. Devnet SOL has no real-world
                        value.
                    </p>
                </section>

                <section className="rounded-xl border border-border bg-card p-6">
                    <h2 className="font-display text-xl font-bold">Program</h2>
                    <a
                        href={explorerAddressUrl(PROGRAM_ID)}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex items-center gap-1 break-all font-mono text-sm text-primary hover:underline"
                    >
                        {PROGRAM_ID}
                        <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <p className="mt-3 text-sm text-muted-foreground">
                        The frontend uses the supplied Anchor IDL. The deployed binary has not been
                        independently matched to the repository Rust source.
                    </p>
                </section>
            </div>
        </div>
    );
};

export default Settings;