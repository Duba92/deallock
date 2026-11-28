/// <reference types="vite/client" />

interface ImportMetaEnv {
    /** Optional custom Solana Devnet RPC endpoint. */
    readonly VITE_SOLANA_RPC_URL?: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
