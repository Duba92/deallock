import { PhasePending } from '@/components/layout/PhasePending';

const TransactionHistory = () => (
    <PhasePending
        eyebrow="Transaction History"
        title="Every escrow action, verifiable"
        description="Create, fund, release and refund transactions for your deals, with Solana Explorer links."
        phase="Phase 6 · Frontend"
        planned={[
            'Signatures fetched from Devnet for each of your deal accounts.',
            'Each transaction labelled by instruction: create, fund, release or refund.',
            'Direct links to explorer.solana.com with cluster set to devnet.',
        ]}
    />
);

export default TransactionHistory;
