import { type ReactNode } from 'react';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { RPC_ENDPOINT } from '@/config/solana';

/**
 * Devnet connection + universal wallet support.
 *
 * Passing an empty adapter list lets the wallet provider auto-discover every
 * Wallet Standard wallet (Phantom, Solflare, Backpack, Glow, and any other
 * compatible wallet) and, on mobile web, a Wallet Adapter mobile connection.
 * No single wallet is required or forced.
 */
export const SolanaProvider = ({ children }: { children: ReactNode }) => (
    <ConnectionProvider endpoint={RPC_ENDPOINT} config={{ commitment: 'confirmed' }}>
        <WalletProvider wallets={[]} autoConnect>
            {children}
        </WalletProvider>
    </ConnectionProvider>
);