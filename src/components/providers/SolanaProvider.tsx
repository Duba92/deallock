import { useMemo, type ReactNode } from 'react';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { RPC_ENDPOINT } from '@/config/solana';
import { TemporaryWalletAdapter } from '@/lib/temporary-wallet-adapter';

/**
 * Devnet connection + universal wallet support.
 *
 * Passing an empty adapter list lets the wallet provider auto-discover every
 * Wallet Standard wallet (Phantom, Solflare, Backpack, Glow, and any other
 * compatible wallet) and, on mobile web, a Wallet Adapter mobile connection.
 * No single wallet is required or forced.
 *
 * A built-in Temporary (Devnet) wallet is always available so anyone can
 * connect instantly with zero installation; it creates a real in-browser
 * keypair that signs real Devnet transactions.
 */
export const SolanaProvider = ({ children }: { children: ReactNode }) => {
    const wallets = useMemo(() => [new TemporaryWalletAdapter()], []);

    return (
        <ConnectionProvider endpoint={RPC_ENDPOINT} config={{ commitment: 'confirmed' }}>
            <WalletProvider wallets={wallets} autoConnect>
                {children}
            </WalletProvider>
        </ConnectionProvider>
    );
};