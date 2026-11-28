import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';

const TransactionHistory = () => <div className="container py-12 md:py-16">
    <PageHeader eyebrow="Transaction History" title="On-chain activity" description="Confirmed escrow transactions will appear here after the DealLock program is deployed." />
    <div className="mt-8 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">No escrow program is deployed, so DealLock has no escrow transactions to display. This page will not treat local drafts as blockchain activity.</div>
    <div className="mt-6 rounded-xl border border-dashed border-input p-8 text-center"><p className="text-muted-foreground">No on-chain transactions available.</p><Link to="/about" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">View current app status</Link></div>
</div>;
export default TransactionHistory;

