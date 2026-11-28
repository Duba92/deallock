import { PhasePending } from '@/components/layout/PhasePending';

const MyDeals = () => (
    <PhasePending
        eyebrow="My Deals"
        title="Deals you are part of"
        description="Filter by role and status. Every row is a real deal account on Devnet."
        phase="Phase 6 · Frontend"
        planned={[
            'Tabs: As buyer, As seller, All.',
            'Status filters: Pending, Funded, Completed, Refunded.',
            'Amount, counterparty address and deadline countdown for each deal.',
        ]}
    />
);

export default MyDeals;
