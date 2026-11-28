import type { DealDraft, DealStatus, DealTxKind } from '@/types/deal';

const DEMO_STORAGE_KEY = 'deallock:demo-wallet:v1';
const DEMO_STARTING_BALANCE = 100;

export interface DemoIdentity {
    id: 'buyer' | 'seller';
    address: string;
    balance: number; // in SOL
    label: string;
}

export interface DemoDeal {
    id: string;
    title: string;
    description: string;
    amountSol: number;
    seller: string;
    buyer: string;
    status: DealStatus;
    createdAt: number;
    deadline: number;
}

export interface DemoTransaction {
    id: string;
    kind: DealTxKind;
    dealId: string;
    dealTitle: string;
    amountSol: number;
    from: string;
    to: string;
    status: 'completed';
    timestamp: number;
}

interface DemoWalletState {
    activeRole: 'buyer' | 'seller' | null;
    identities: Record<'buyer' | 'seller', DemoIdentity>;
    deals: DemoDeal[];
    transactions: DemoTransaction[];
}

const defaultBuyerAddress = 'D1eM0B5ye9rW8aL3dD2eM4o5D6eM7o8D9eM0b1y2';
const defaultSellerAddress = 'S1eM0S6l4l5e7rW8aL9dD0eM1o2D3eM4o5D6eM7s8';

const initialState: DemoWalletState = {
    activeRole: null,
    identities: {
        buyer: {
            id: 'buyer',
            address: defaultBuyerAddress,
            balance: DEMO_STARTING_BALANCE,
            label: 'Buyer Demo Wallet',
        },
        seller: {
            id: 'seller',
            address: defaultSellerAddress,
            balance: DEMO_STARTING_BALANCE,
            label: 'Seller Demo Wallet',
        },
    },
    deals: [],
    transactions: [],
};

const generateId = (): string => {
    const bytes = crypto.getRandomValues(new Uint8Array(8));
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
};

const loadState = (): DemoWalletState => {
    try {
        const raw = localStorage.getItem(DEMO_STORAGE_KEY);
        if (!raw) return initialState;
        const parsed = JSON.parse(raw);
        return {
            ...initialState,
            ...parsed,
            identities: parsed.identities || initialState.identities,
        };
    } catch {
        return initialState;
    }
};

const saveState = (state: DemoWalletState): void => {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
};

export class DemoWallet {
    private state: DemoWalletState;

    constructor() {
        this.state = loadState();
        this.persist();
    }

    private persist(): void {
        saveState(this.state);
    }

    get enabled(): boolean {
        return true;
    }

    get activeRole(): 'buyer' | 'seller' | null {
        return this.state.activeRole;
    }

    get identities(): Record<'buyer' | 'seller', DemoIdentity> {
        return this.state.identities;
    }

    get deals(): DemoDeal[] {
        return this.state.deals;
    }

    get transactions(): DemoTransaction[] {
        return this.state.transactions;
    }

    get currentIdentity(): DemoIdentity | null {
        if (!this.state.activeRole) return null;
        return this.state.identities[this.state.activeRole];
    }

    setRole(role: 'buyer' | 'seller'): void {
        this.state.activeRole = role;
        this.persist();
    }

    clearRole(): void {
        this.state.activeRole = null;
        this.persist();
    }

    getBalance(role: 'buyer' | 'seller'): number {
        return this.state.identities[role].balance;
    }

    getCurrentBalance(): number | null {
        if (!this.state.activeRole) return null;
        return this.state.identities[this.state.activeRole].balance;
    }

    getCurrentAddress(): string | null {
        if (!this.state.activeRole) return null;
        return this.state.identities[this.state.activeRole].address;
    }

    getCurrentLabel(): string | null {
        if (!this.state.activeRole) return null;
        return this.state.identities[this.state.activeRole].label;
    }

    createDeal(draft: DealDraft): DemoDeal {
        const buyer = this.state.activeRole;
        if (!buyer) throw new Error('No demo role selected.');
        const buyerAddress = this.state.identities[buyer].address;

        const deal: DemoDeal = {
            id: generateId(),
            title: draft.title.trim(),
            description: draft.description.trim(),
            amountSol: Number(draft.amountSol),
            seller: draft.seller.trim(),
            buyer: buyerAddress,
            status: 'pending',
            createdAt: Date.now(),
            deadline: new Date(draft.deadline).getTime(),
        };

        this.state.deals.unshift(deal);
        this.persist();
        return deal;
    }

    fundDeal(dealId: string): void {
        const deal = this.state.deals.find((d) => d.id === dealId);
        if (!deal) throw new Error('Deal not found.');
        if (deal.status !== 'pending') throw new Error('Only pending deals can be funded.');
        if (deal.buyer !== this.getCurrentAddress()) throw new Error('Only the buyer can fund.');

        const buyerIdentity = this.state.identities.buyer;
        if (buyerIdentity.balance < deal.amountSol) {
            throw new Error('Insufficient demo balance.');
        }

        buyerIdentity.balance -= deal.amountSol;
        deal.status = 'funded';
        this.recordTransaction('fund', deal.id, deal.title, deal.amountSol, deal.buyer, deal.seller);
        this.persist();
    }

    confirmDelivery(dealId: string): void {
        const deal = this.state.deals.find((d) => d.id === dealId);
        if (!deal) throw new Error('Deal not found.');
        if (deal.status !== 'funded') throw new Error('Only funded deals can be confirmed.');
        if (deal.seller !== this.getCurrentAddress()) throw new Error('Only the seller can confirm delivery.');

        deal.status = 'deliveryConfirmed';
        this.recordTransaction('confirmDelivery', deal.id, deal.title, deal.amountSol, deal.seller, deal.buyer);
        this.persist();
    }

    releasePayment(dealId: string): void {
        const deal = this.state.deals.find((d) => d.id === dealId);
        if (!deal) throw new Error('Deal not found.');
        if (deal.status !== 'deliveryConfirmed') throw new Error('Only delivery-confirmed deals can be released.');
        if (deal.buyer !== this.getCurrentAddress()) throw new Error('Only the buyer can release payment.');

        const sellerIdentity = this.state.identities.seller;
        sellerIdentity.balance += deal.amountSol;
        deal.status = 'completed';
        this.recordTransaction('release', deal.id, deal.title, deal.amountSol, deal.buyer, deal.seller);
        this.persist();
    }

    refundExpired(dealId: string): void {
        const deal = this.state.deals.find((d) => d.id === dealId);
        if (!deal) throw new Error('Deal not found.');
        if (deal.status !== 'funded') throw new Error('Only funded deals can be refunded.');
        if (deal.buyer !== this.getCurrentAddress()) throw new Error('Only the buyer can request a refund.');
        if (Date.now() <= deal.deadline) throw new Error('Deadline has not passed yet.');

        const buyerIdentity = this.state.identities.buyer;
        buyerIdentity.balance += deal.amountSol;
        deal.status = 'refunded';
        this.recordTransaction('refund', deal.id, deal.title, deal.amountSol, deal.seller, deal.buyer);
        this.persist();
    }

    private recordTransaction(
        kind: DealTxKind,
        dealId: string,
        dealTitle: string,
        amountSol: number,
        from: string,
        to: string,
    ): void {
        const transaction: DemoTransaction = {
            id: generateId(),
            kind,
            dealId,
            dealTitle,
            amountSol,
            from,
            to,
            status: 'completed',
            timestamp: Date.now(),
        };
        this.state.transactions.unshift(transaction);
    }

    reset(): void {
        this.state = {
            ...initialState,
            activeRole: null,
        };
        this.persist();
    }

    getDealsForRole(role: 'buyer' | 'seller'): DemoDeal[] {
        const address = this.state.identities[role].address;
        return this.state.deals.filter((d) => d.buyer === address || d.seller === address);
    }

    getTransactionsForRole(role: 'buyer' | 'seller'): DemoTransaction[] {
        const address = this.state.identities[role].address;
        return this.state.transactions.filter((t) => t.from === address || t.to === address);
    }

    getDeal(dealId: string): DemoDeal | undefined {
        return this.state.deals.find((d) => d.id === dealId);
    }
}

export const demoWallet = new DemoWallet();
