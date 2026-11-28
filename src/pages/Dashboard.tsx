import { PhasePending } from '@/components/layout/PhasePending';

const Dashboard = () => (
    <PhasePending
        eyebrow="Dashboard"
        title="Your escrow overview"
        description="All deals you are part of, as buyer or seller, read directly from Solana Devnet."
        phase="Phase 6 · Frontend"
        planned={[
            'Totals for pending, funded, completed and refunded deals.',
            'Separate lists for deals you created as buyer and deals you received as seller.',
            'Locked SOL, read from on-chain deal accounts.',
        ]}
    />
);

export default Dashboard;
