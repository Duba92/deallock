import {
    AnchorProvider,
    BN,
    Program,
    type Idl,
} from '@coral-xyz/anchor';
import type { Wallet as ProviderWallet } from '@coral-xyz/anchor/dist/cjs/provider';
import { sha256 } from '@noble/hashes/sha256';
import { Buffer } from 'buffer';
import {
    Connection,
    PublicKey,
    SystemProgram,
    Transaction,
    VersionedTransaction,
} from '@solana/web3.js';
import suppliedIdl from '@/idl/deallock.json';
import { PROGRAM_ID } from '@/config/solana';
import { solToLamports } from '@/lib/format';
import type { Deal, DealDraft, DealStatus, DealTxKind } from '@/types/deal';

type LegacyTypeDefinition = {
    name: string;
    type: {
        kind: string;
        fields?: Array<{ name: string; type: unknown; index?: boolean }>;
        variants?: Array<{ name: string; fields?: unknown[] }>;
    };
};

type LegacyIdl = {
    version: string;
    name: string;
    instructions: Array<{
        name: string;
        accounts: Array<{ name: string; isMut: boolean; isSigner: boolean }>;
        args: Array<{ name: string; type: unknown }>;
    }>;
    accounts: LegacyTypeDefinition[];
    types: LegacyTypeDefinition[];
    events: Array<{
        name: string;
        fields: Array<{ name: string; type: unknown; index?: boolean }>;
    }>;
    errors: Array<{ code: number; name: string; msg: string }>;
};

const sourceIdl = suppliedIdl as unknown as LegacyIdl;

const discriminator = (value: string): number[] =>
    Array.from(sha256(new TextEncoder().encode(value)).subarray(0, 8));

const snakeCase = (name: string): string =>
    name.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);

const modernType = (type: unknown): unknown => {
    if (type === 'publicKey') return 'pubkey';
    if (Array.isArray(type)) return type.map(modernType);
    if (type && typeof type === 'object') {
        const entries = Object.entries(type as Record<string, unknown>).map(([key, value]) => {
            if (key === 'defined' && typeof value === 'string') {
                return [key, { name: value }];
            }
            return [key, modernType(value)];
        });
        return Object.fromEntries(entries);
    }
    return type;
};

const modernDefinition = (definition: LegacyTypeDefinition) => ({
    name: definition.name,
    type: {
        ...definition.type,
        ...(definition.type.fields
            ? {
                fields: definition.type.fields.map(({ name, type }) => ({
                    name,
                    type: modernType(type),
                })),
            }
            : {}),
    },
});

/**
 * The supplied IDL is the legacy Anchor JSON format. This adapter only reshapes
 * its declared interface for Anchor 0.32; it does not add or alter instructions.
 */
export const deallockIdl = {
    address: PROGRAM_ID,
    metadata: {
        name: sourceIdl.name,
        version: sourceIdl.version,
        spec: '0.1.0',
    },
    instructions: sourceIdl.instructions.map((instruction) => ({
        name: instruction.name,
        discriminator: discriminator(`global:${snakeCase(instruction.name)}`),
        accounts: instruction.accounts.map(({ name, isMut, isSigner }) => ({
            name,
            writable: isMut,
            signer: isSigner,
        })),
        args: instruction.args.map(({ name, type }) => ({ name, type: modernType(type) })),
    })),
    accounts: sourceIdl.accounts.map(({ name }) => ({
        name,
        discriminator: discriminator(`account:${name}`),
    })),
    events: sourceIdl.events.map(({ name }) => ({
        name,
        discriminator: discriminator(`event:${name}`),
    })),
    errors: sourceIdl.errors,
    types: [
        ...sourceIdl.accounts.map(modernDefinition),
        ...sourceIdl.types.map(modernDefinition),
        ...sourceIdl.events.map(({ name, fields }) => ({
            name,
            type: {
                kind: 'struct',
                fields: fields.map(({ name: fieldName, type }) => ({
                    name: fieldName,
                    type: modernType(type),
                })),
            },
        })),
    ],
} as Idl;

const readOnlyWallet: ProviderWallet = {
    publicKey: SystemProgram.programId,
    signTransaction: async <T extends Transaction | VersionedTransaction>(transaction: T): Promise<T> => {
        void transaction;
            throw new Error('Connect your wallet before signing a transaction.');
    },
    signAllTransactions: async <T extends Transaction | VersionedTransaction>(transactions: T[]): Promise<T[]> => {
        void transactions;
            throw new Error('Connect your wallet before signing a transaction.');
    },
};

export const createDealLockProgram = (connection: Connection, wallet?: ProviderWallet | null): Program =>
    new Program(
        deallockIdl,
        new AnchorProvider(connection, wallet ?? readOnlyWallet, {
            commitment: 'confirmed',
            preflightCommitment: 'confirmed',
        }),
    );

export const deriveDealPda = (buyer: PublicKey, dealId: BN): [PublicKey, number] =>
    PublicKey.findProgramAddressSync(
        [Buffer.from('deal'), buyer.toBuffer(), dealId.toArrayLike(Buffer, 'le', 8)],
        new PublicKey(PROGRAM_ID),
    );

export const deriveVaultPda = (deal: PublicKey): [PublicKey, number] =>
    PublicKey.findProgramAddressSync(
        [Buffer.from('vault'), deal.toBuffer()],
        new PublicKey(PROGRAM_ID),
    );

const newDealId = (): BN => new BN(crypto.getRandomValues(new Uint8Array(8)), 'le');

type DecodedDeal = {
    buyer: PublicKey;
    seller: PublicKey;
    dealId: BN;
    title: string;
    description: string;
    amountLamports: BN;
    deadline: BN;
    createdAt: BN;
    status: Record<string, unknown> | string;
    bump: number;
};

type DealAccountClient = {
    fetch(address: PublicKey): Promise<unknown>;
    all(): Promise<Array<{ publicKey: PublicKey; account: unknown }>>;
};

type DynamicDealProgram = Program & {
    account: { deal: DealAccountClient };
    methods: {
        createDeal: (
            dealId: BN,
            title: string,
            description: string,
            amountLamports: BN,
            deadline: BN,
        ) => RpcMethod;
        fundDeal: () => RpcMethod;
        confirmDelivery: () => RpcMethod;
        releasePayment: () => RpcMethod;
        refundExpired: () => RpcMethod;
    };
};

type RpcMethod = {
    accountsStrict(accounts: Record<string, PublicKey>): { rpc(): Promise<string> };
};

const dynamicProgram = (program: Program): DynamicDealProgram =>
    program as DynamicDealProgram;

const normalizeStatus = (value: DecodedDeal['status']): DealStatus => {
    const key = typeof value === 'string' ? value : Object.keys(value)[0];
    switch (key) {
        case 'pending':
        case 'Pending':
            return 'pending';
        case 'funded':
        case 'Funded':
            return 'funded';
        case 'deliveryConfirmed':
        case 'DeliveryConfirmed':
            return 'deliveryConfirmed';
        case 'completed':
        case 'Completed':
            return 'completed';
        case 'refunded':
        case 'Refunded':
            return 'refunded';
        default:
            throw new Error(`Unsupported on-chain deal status: ${String(key)}.`);
    }
};

const toDeal = (address: PublicKey, value: unknown): Deal => {
    const account = value as DecodedDeal;
    return {
        address: address.toBase58(),
        dealId: account.dealId.toString(10),
        buyer: account.buyer.toBase58(),
        seller: account.seller.toBase58(),
        title: account.title,
        description: account.description,
        amountLamports: BigInt(account.amountLamports.toString(10)),
        deadline: Number(account.deadline.toString(10)),
        createdAt: Number(account.createdAt.toString(10)),
        status: normalizeStatus(account.status),
        bump: account.bump,
    };
};

export const fetchOnChainDeal = async (program: Program, address: string): Promise<Deal> => {
    const publicKey = new PublicKey(address);
    const account = await dynamicProgram(program).account.deal.fetch(publicKey);
    return toDeal(publicKey, account);
};

export const fetchOnChainDeals = async (
    program: Program,
    walletAddress: string,
): Promise<Deal[]> => {
    const accounts = await dynamicProgram(program).account.deal.all();
    return accounts
        .map(({ publicKey, account }) => toDeal(publicKey, account))
        .filter((deal) => deal.buyer === walletAddress || deal.seller === walletAddress)
        .sort((left, right) => right.createdAt - left.createdAt);
};

export const getConfirmedChainTime = async (connection: Connection): Promise<number> => {
    const slot = await connection.getSlot('confirmed');
    const blockTime = await connection.getBlockTime(slot);
    if (blockTime === null) {
        throw new Error('Devnet did not return the current confirmed block time. Try refreshing.');
    }
    return blockTime;
};

export type DealAction = 'fund' | 'confirmDelivery' | 'release' | 'refund';

export type SubmittedDealTransaction = {
    signature: string;
    dealAddress: string;
    dealId?: string;
    kind: DealTxKind;
};

export const createOnChainDeal = async (
    program: Program,
    buyer: PublicKey,
    draft: DealDraft,
): Promise<SubmittedDealTransaction> => {
    const dealId = newDealId();
    const [deal] = deriveDealPda(buyer, dealId);
    const [vault] = deriveVaultPda(deal);
    const seller = new PublicKey(draft.seller.trim());
    const amountLamports = new BN(solToLamports(draft.amountSol).toString());
    const deadline = new BN(Math.floor(new Date(draft.deadline).getTime() / 1000));
    const signature = await dynamicProgram(program).methods.createDeal(
        dealId,
        draft.title.trim(),
        draft.description.trim(),
        amountLamports,
        deadline,
    ).accountsStrict({
        buyer,
        seller,
        deal,
        vault,
        systemProgram: SystemProgram.programId,
    }).rpc();
    return { signature, dealAddress: deal.toBase58(), dealId: dealId.toString(10), kind: 'create' };
};

export const submitDealAction = async (
    program: Program,
    connection: Connection,
    wallet: PublicKey,
    address: string,
    action: DealAction,
): Promise<SubmittedDealTransaction> => {
    const deal = await fetchOnChainDeal(program, address);
    const chainTime = action === 'release' ? null : await getConfirmedChainTime(connection);
    const buyer = new PublicKey(deal.buyer);
    const seller = new PublicKey(deal.seller);
    const dealAddress = new PublicKey(deal.address);
    const [derivedDeal] = deriveDealPda(buyer, new BN(deal.dealId));
    if (!derivedDeal.equals(dealAddress)) {
        throw new Error('The fetched deal address does not match its on-chain PDA.');
    }
    const [vault] = deriveVaultPda(dealAddress);

    let signature: string;
    let kind: DealTxKind;

    if (action === 'fund') {
        if (!wallet.equals(buyer)) throw new Error('Only the buyer wallet can fund this deal.');
        if (deal.status !== 'pending') throw new Error('Only a pending deal can be funded.');
        if (chainTime === null || chainTime >= deal.deadline) throw new Error('This deal deadline has passed; funding is no longer available.');
        signature = await dynamicProgram(program).methods.fundDeal().accountsStrict({
            buyer: wallet,
            deal: dealAddress,
            vault,
            systemProgram: SystemProgram.programId,
        }).rpc();
        kind = 'fund';
    } else if (action === 'confirmDelivery') {
        if (!wallet.equals(seller)) throw new Error('Only the assigned seller wallet can confirm delivery.');
        if (deal.status !== 'funded') throw new Error('Delivery can only be confirmed for a funded deal.');
        if (chainTime === null || chainTime >= deal.deadline) throw new Error('The delivery deadline has passed; delivery confirmation is no longer available.');
        signature = await dynamicProgram(program).methods.confirmDelivery().accountsStrict({
            buyer,
            seller: wallet,
            deal: dealAddress,
            vault,
        }).rpc();
        kind = 'confirmDelivery';
    } else if (action === 'release') {
        if (!wallet.equals(buyer)) throw new Error('Only the buyer wallet can release payment.');
        if (deal.status !== 'deliveryConfirmed') throw new Error('Payment can only be released after seller delivery confirmation.');
        signature = await dynamicProgram(program).methods.releasePayment().accountsStrict({
            buyer: wallet,
            seller,
            deal: dealAddress,
            vault,
        }).rpc();
        kind = 'release';
    } else {
        if (!wallet.equals(buyer)) throw new Error('Only the buyer wallet can request this refund.');
        if (deal.status !== 'funded') throw new Error('Only a funded deal can be refunded.');
        if (chainTime === null || chainTime <= deal.deadline) throw new Error('The on-chain deadline has not passed; refunds are not available yet.');
        signature = await dynamicProgram(program).methods.refundExpired().accountsStrict({
            buyer: wallet,
            deal: dealAddress,
            vault,
        }).rpc();
        kind = 'refund';
    }

    return { signature, dealAddress: deal.address, kind };
};

