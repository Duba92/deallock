import {
    BaseSignerWalletAdapter,
    WalletNotConnectedError,
    WalletReadyState,
    type SupportedTransactionVersions,
    type TransactionOrVersionedTransaction,
    type WalletName,
} from '@solana/wallet-adapter-base';
import { Keypair, PublicKey, VersionedTransaction, type TransactionVersion } from '@solana/web3.js';

const STORAGE_KEY = 'deallock:temporary-wallet:secret-key';

/**
 * A real, zero-install Solana wallet that lives entirely in the browser.
 *
 * It generates a genuine keypair (never shown to the user) and signs real
 * Devnet transactions. No extension, account, or seed phrase is required, and
 * nothing is simulated: signatures and balances are real on-chain data.
 *
 * The secret key is kept only in this browser's local storage for Devnet
 * testing. It is never rendered in the UI.
 */
export class TemporaryWalletAdapter extends BaseSignerWalletAdapter<'Temporary Wallet'> {
    readonly name = 'Temporary Wallet' as WalletName<'Temporary Wallet'>;
    readonly url = 'https://solana.com';
    readonly icon = '';
    readonly readyState = WalletReadyState.Loadable;
    readonly supportedTransactionVersions: SupportedTransactionVersions = new Set<TransactionVersion>([0]);

    private keypair: Keypair | null;
    private currentPublicKey: PublicKey | null;
    private isConnecting = false;

    constructor() {
        super();
        this.keypair = this.loadKeypair();
        this.currentPublicKey = this.keypair?.publicKey ?? null;
    }

    get publicKey(): PublicKey | null {
        return this.currentPublicKey;
    }

    get connecting(): boolean {
        return this.isConnecting;
    }

    async connect(): Promise<void> {
        if (this.currentPublicKey) return;
        this.isConnecting = true;
        try {
            if (!this.keypair) {
                this.keypair = Keypair.generate();
                this.persistKeypair();
            }
            this.currentPublicKey = this.keypair.publicKey;
            this.emit('connect', this.currentPublicKey);
        } finally {
            this.isConnecting = false;
        }
    }

    async disconnect(): Promise<void> {
        this.currentPublicKey = null;
        this.emit('disconnect');
    }

    async signTransaction<T extends TransactionOrVersionedTransaction<this['supportedTransactionVersions']>>(
        transaction: T,
    ): Promise<T> {
        if (!this.keypair || !this.currentPublicKey) {
            throw new WalletNotConnectedError();
        }
        if (transaction instanceof VersionedTransaction) {
            transaction.sign([this.keypair]);
        } else {
            transaction.partialSign(this.keypair);
        }
        return transaction;
    }

    private loadKeypair(): Keypair | null {
        if (typeof window === 'undefined') return null;
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY);
            if (!raw) return null;
            const bytes = JSON.parse(raw) as number[];
            if (!Array.isArray(bytes) || bytes.length !== 64) return null;
            return Keypair.fromSecretKey(new Uint8Array(bytes));
        } catch {
            return null;
        }
    }

    private persistKeypair(): void {
        if (typeof window === 'undefined' || !this.keypair) return;
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(this.keypair.secretKey)));
        } catch {
            // Storage may be unavailable (private mode); the wallet still works
            // for this session without persistence.
        }
    }
}