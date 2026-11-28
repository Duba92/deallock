import { PhasePending } from '@/components/layout/PhasePending';

const CreateDeal = () => (
    <PhasePending
        eyebrow="Create Deal"
        title="Lock a new payment"
        description="Enter the seller, what they will deliver, the agreed SOL amount and a deadline."
        phase="Phase 6 · Frontend"
        planned={[
            'Validated form: seller wallet, title, description, SOL amount and deadline.',
            'Review screen showing exactly what you will sign.',
            'Two Phantom-signed transactions: create_deal, then fund_deal.',
        ]}
    />
);

export default CreateDeal;
