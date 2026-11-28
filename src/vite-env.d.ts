/// <reference types="vite/client" />

interface ImportMetaEnv {
    /** Optional custom Solana Devnet RPC endpoint. */
    readonly VITE_SOLANA_RPC_URL?: string;
    /** Enable the Temporary Demo Wallet for presentations and testing. */
    readonly VITE_ENABLE_DEMO_WALLET?: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
