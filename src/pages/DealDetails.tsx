import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PublicKey } from '@solana/web3.js';
import { ExternalLink } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { getSavedDrafts } from '@/lib/drafts';
import { formatDateTime, formatSol, lamportsToSol, STATUS_LABEL } from '@/lib/format';
import { useDealLock, getSolanaErrorMessage } from '@/hooks/useDealLock';
import { explorerAddressUrl, explorerTxUrl } from '@/config/solana';
import type { DealAction } from '@/lib/deallock-client';

const DealDetails = () => {
    const { dealAddress = '' } = useParams();
    const draft = getSavedDrafts().find((item) => item.id === dealAddress);
    const { connected, publicKey, loadDeal, getChainTime, actOnDeal } = useDealLock();
    const [deal, setDeal] = useState<Awaited<ReturnType<typeof loadDeal>> | null>(null);
    const [loading, setLoading] = useState(false);
    const [loadError, setLoadError] = useState('');
    const [chainTime, setChainTime] = useState<number | null>(null);
    const [chainTimeError, setChainTimeError] = useState('');
    const [action, setAction] = useState<DealAction | null>(null);
    const [refreshing, setRefreshing] = useState(false);
    const [actionError, setActionError] = useState('');
    const [transaction, setTransaction] = useState<{ signature: string; historyWarning?: string } | null>(null);
    const [linkCopied, setLinkCopied] = useState(false);

    useEffect(() => {
        if (draft) return;
        let cancelled = false;
        setDeal(null);
        setChainTime(null);
        setLoading(true);
        setLoadError('');
        setChainTimeError('');
        try {
            new PublicKey(dealAddress);
        } catch {
            setLoadError('This address is not a valid Solana account.');
            setLoading(false);
            return;
        }
        void loadDeal(dealAddress)
            .then((loaded) => {
                if (!cancelled) setDeal(loaded);
            })
            .catch((error: unknown) => {
                if (!cancelled) setLoadError(getSolanaErrorMessage(error));
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => { cancelled = true; };
    }, [dealAddress, draft, loadDeal]);

    useEffect(() => {
        if (!deal) return;
        let cancelled = false;
        setChainTimeError('');
        void getChainTime()
            .then((time) => {
                if (!cancelled) setChainTime(time);
            })
            .catch((error: unknown) => {
                if (!cancelled) setChainTimeError(getSolanaErrorMessage(error));
            });
        return () => { cancelled = true; };
    }, [deal, getChainTime]);

    const runAction = async (nextAction: DealAction) => {
        if (!deal) return;
        setAction(nextAction);
        setActionError('');
        setTransaction(null);
        try {
            const confirmed = await actOnDeal(deal.address, nextAction);
            setTransaction(confirmed);
            try {
                const [latestDeal, latestChainTime] = await Promise.all([
                    loadDeal(deal.address),
                    getChainTime(),
                ]);
                setDeal(latestDeal);
                setChainTime(latestChainTime);
                setChainTimeError('');
            } catch (error) {
                setActionError(`Transaction confirmed, but refreshing deal details failed: ${getSolanaErrorMessage(error)}`);
            }
        } catch (error) {
            setActionError(getSolanaErrorMessage(error));
        } finally {
            setAction(null);
        }
    };

    const refreshOnChain = async () => {
        if (!deal) return;
        setRefreshing(true);
        setActionError('');
        try {
            const [latestDeal, latestChainTime] = await Promise.all([
                loadDeal(deal.address),
                getChainTime(),
            ]);
            setDeal(latestDeal);
            setChainTime(latestChainTime);
            setChainTimeError('');
        } catch (error) {
            setActionError(getSolanaErrorMessage(error));
        } finally {
            setRefreshing(false);
        }
    };

    const copyDealLink = async (address: string) => {
        try {
            await navigator.clipboard.writeText(`${window.location.origin}/deals/${address}`);
            setLinkCopied(true);
            window.setTimeout(() => setLinkCopied(false), 2000);
        } catch {
            setLinkCopied(false);
        }
    };

    if (draft) return <div className="container py-12 md:py-16">
        <PageHeader eyebrow="Prepared terms" title={draft.title} description="Review the prepared deal terms saved in this browser." />
        <div className="mt-8 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">These are prepared terms only. They have no on-chain address, have not been funded, and cannot transfer SOL.</div>
        <dl className="mt-6 grid max-w-2xl gap-4 rounded-xl border border-border bg-card p-6">
            <div><dt className="text-sm text-muted-foreground">Seller wallet</dt><dd className="mt-1 break-all font-mono text-sm">{draft.seller}</dd></div>
            <div><dt className="text-sm text-muted-foreground">Amount</dt><dd className="mt-1">{formatSol(Number(draft.amountSol))}</dd></div>
            <div><dt className="text-sm text-muted-foreground">Delivery deadline</dt><dd className="mt-1">{new Date(draft.deadline).toLocaleString()}</dd></div>
            <div><dt className="text-sm text-muted-foreground">Description</dt><dd className="mt-1 whitespace-pre-wrap">{draft.description}</dd></div>
            <div><dt className="text-sm text-muted-foreground">Saved</dt><dd className="mt-1">{new Date(draft.savedAt).toLocaleString()}</dd></div>
        </dl>
        <div className="mt-5 flex gap-4"><Link to="/create" state={{ draft, savedId: draft.id }} className="text-sm font-semibold text-primary hover:underline">Edit terms</Link><Link to="/deals" className="text-sm font-semibold text-primary hover:underline">Back to deals</Link></div>
    </div>;

    if (loading) return <div className="container py-12"><PageHeader eyebrow="Devnet Deal" title="Loading deal…" description="Fetching the account from Solana Devnet." /></div>;
    if (loadError || !deal) return <div className="container py-12">
        <PageHeader eyebrow="Deal Details" title="Deal unavailable" description={loadError || 'The requested on-chain deal could not be loaded.'} />
        <Link to="/deals" className="mt-5 inline-block text-primary underline">Return to deals</Link>
    </div>;

    const walletAddress = publicKey?.toBase58();
    const isBuyer = walletAddress === deal.buyer;
    const isSeller = walletAddress === deal.seller;
    const beforeDeadline = chainTime !== null && chainTime < deal.deadline;
    const refundAvailable = chainTime !== null && chainTime > deal.deadline;

    return <div className="container py-12 md:py-16">
        <PageHeader eyebrow="On-chain Deal" title={deal.title} description="Deal data and status loaded from its Devnet account." />
        <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-accent px-3 py-1 text-sm font-semibold text-accent-foreground">{STATUS_LABEL[deal.status]}</span>
            <span className="text-sm text-muted-foreground">Deal ID {deal.dealId}</span>
            <a className="inline-flex items-center gap-1 text-sm font-medium text-primary underline" href={explorerAddressUrl(deal.address)} target="_blank" rel="noreferrer">View account <ExternalLink className="h-3.5 w-3.5" /></a>
            <Button variant="outline" size="sm" onClick={() => void copyDealLink(deal.address)}>{linkCopied ? 'Link copied' : 'Copy deal link'}</Button>
        </div>
        <dl className="mt-6 grid max-w-3xl gap-4 rounded-xl border border-border bg-card p-6 sm:grid-cols-2">
            <div><dt className="text-sm text-muted-foreground">Agreed amount</dt><dd className="mt-1 font-semibold">{formatSol(lamportsToSol(deal.amountLamports))}</dd></div>
            <div><dt className="text-sm text-muted-foreground">Delivery deadline (Devnet time)</dt><dd className="mt-1">{formatDateTime(deal.deadline)}</dd></div>
            <div><dt className="text-sm text-muted-foreground">Buyer</dt><dd className="mt-1 break-all font-mono text-sm">{deal.buyer}</dd></div>
            <div><dt className="text-sm text-muted-foreground">Seller</dt><dd className="mt-1 break-all font-mono text-sm">{deal.seller}</dd></div>
            <div className="sm:col-span-2"><dt className="text-sm text-muted-foreground">Description</dt><dd className="mt-1 whitespace-pre-wrap">{deal.description}</dd></div>
            <div><dt className="text-sm text-muted-foreground">Created</dt><dd className="mt-1">{formatDateTime(deal.createdAt)}</dd></div>
            <div><dt className="text-sm text-muted-foreground">Deal account</dt><dd className="mt-1 break-all font-mono text-xs">{deal.address}</dd></div>
        </dl>

        <section className="mt-6 max-w-3xl rounded-xl border border-border bg-card p-6">
            <h2 className="font-display text-xl font-bold">Available actions</h2>
            <Button className="mt-3" size="sm" variant="outline" onClick={() => void refreshOnChain()} disabled={refreshing || !!action}>{refreshing ? 'Refreshing…' : 'Refresh status and chain time'}</Button>
            {!connected && <p className="mt-3 text-sm text-muted-foreground">Connect your wallet to act on this deal.</p>}
            {connected && !isBuyer && !isSeller && <p className="mt-3 text-sm text-muted-foreground">The connected wallet is not a party to this deal.</p>}
            {chainTimeError && <p role="alert" className="mt-3 text-sm text-destructive">{chainTimeError}</p>}
            {actionError && <p role="alert" className="mt-3 text-sm text-destructive">{actionError}</p>}
            {transaction && <div role="status" className="mt-4 rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950">
                <p className="font-semibold">Transaction confirmed on Devnet.</p>
                <a className="mt-1 inline-block break-all underline" href={explorerTxUrl(transaction.signature)} target="_blank" rel="noreferrer">{transaction.signature}</a>
                {transaction.historyWarning && <p className="mt-2">{transaction.historyWarning}</p>}
            </div>}
            {connected && <div className="mt-4 flex flex-wrap gap-3">
                {isBuyer && deal.status === 'pending' && beforeDeadline && <Button disabled={!!action} onClick={() => void runAction('fund')}>{action === 'fund' ? 'Waiting for confirmation…' : 'Fund escrow'}</Button>}
                {isSeller && deal.status === 'funded' && beforeDeadline && <Button disabled={!!action} onClick={() => void runAction('confirmDelivery')}>{action === 'confirmDelivery' ? 'Waiting for confirmation…' : 'Confirm delivery'}</Button>}
                {isBuyer && deal.status === 'deliveryConfirmed' && <Button disabled={!!action} onClick={() => void runAction('release')}>{action === 'release' ? 'Waiting for confirmation…' : 'Release payment'}</Button>}
                {isBuyer && deal.status === 'funded' && refundAvailable && <Button variant="outline" disabled={!!action} onClick={() => void runAction('refund')}>{action === 'refund' ? 'Waiting for confirmation…' : 'Refund expired deal'}</Button>}
                {isBuyer && deal.status === 'funded' && !refundAvailable && !beforeDeadline && !chainTimeError && <p className="self-center text-sm text-muted-foreground">The deadline has passed on Devnet; waiting for the chain timestamp to advance before refund eligibility.</p>}
                {isSeller && deal.status === 'funded' && !beforeDeadline && !chainTimeError && <p className="self-center text-sm text-muted-foreground">The delivery deadline has passed. Delivery confirmation is disabled.</p>}
            </div>}
            {action && <p role="status" className="mt-3 text-sm text-muted-foreground">Approve the transaction in your wallet. Success is shown only after Devnet confirms it.</p>}
        </section>
        <Link to="/deals" className="mt-6 inline-block text-sm font-semibold text-primary hover:underline">Back to deals</Link>
    </div>;
};

export default DealDetails;
