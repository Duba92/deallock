import { PhasePending } from '@/components/layout/PhasePending';

const DealDetails = () => (
    <PhasePending
        eyebrow="Deal Details"
        title="Deal"
        description="Full on-chain record of a single deal and the actions available to you."
        phase="Phase 6 · Frontend"
        planned={[
            'Buyer, seller, amount, deadline, status and creation time from the deal account.',
            'Fund, Release or Refund buttons. Each appears only when the program would allow it.',
            'Transaction signatures with Solana Explorer links.',
        ]}
    />
);

export default DealDetails;
