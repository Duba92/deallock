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
import { demoWallet } from '@/lib/demo-wallet';
import type { DealStatus } from '@/types/deal';
import { cn } from '@/lib/utils';

type DisplayDeal = {
    id: string;
    dealId?: string;
    title: string;
    description: string;
    buyer: string;
    seller: string;
    amount: number; // in SOL
    status: DealStatus;
    createdAt: number; // ms
    deadline: number; // ms
    address?: string;
};

const DealDetails = () => {
    const { dealAddress = '' } = useParams();
    const draft = getSavedDrafts().find((item) => item.id === dealAddress);
    const { connected, publicKey, loadDeal, getChainTime, actOnDeal } = useDealLock();
    const demoActive = demoWallet.activeRole !== null;
    const demoIdentity = demoWallet.currentIdentity;
    const [deal, setDeal] = useState<Awaited<ReturnType<typeof loadDeal>> | null>(null);
    const [demoDeal, setDemoDeal] = useState<ReturnType<typeof demoWallet.getDeal> | undefined>(undefined);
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
        if (demoActive) {
            const d = demoWallet.getDeal(dealAddress);
            setDemoDeal(d);
            setLoading(false);
            return;
        }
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
    }, [dealAddress, draft, demoActive, loadDeal]);

    useEffect(() => {
        if (!deal && !demoActive) return;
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
    }, [deal, getChainTime, demoActive]);

    const runAction = async (nextAction: DealAction) => {
        if (demoActive) {
            if (!demoIdentity) return;
            setAction(nextAction);
            setActionError('');
            try {
                if (nextAction === 'fund') demoWallet.fundDeal(dealAddress);
                else if (nextAction === 'confirmDelivery') demoWallet.confirmDelivery(dealAddress);
                else if (nextAction === 'release') demoWallet.releasePayment(dealAddress);
                else if (nextAction === 'refund') demoWallet.refundExpired(dealAddress);
                const updated = demoWallet.getDeal(dealAddress);
                if (updated) setDemoDeal(updated);
            } catch (error) {
                setActionError(error instanceof Error ? error.message : 'Demo action failed.');
            } finally {
                setAction(null);
            }
            return;
        }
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
        if (!deal && !demoActive) return;
        setRefreshing(true);
        setActionError('');
        try {
            if (demoActive) {
                const updated = demoWallet.getDeal(dealAddress);
                if (updated) setDemoDeal(updated);
            } else {
                const [latestDeal, latestChainTime] = await Promise.all([
                    loadDeal(dealAddress),
                    getChainTime(),
                ]);
                setDeal(latestDeal);
                setChainTime(latestChainTime);
                setChainTimeError('');
            }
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
    if (loadError || (!deal && !demoDeal)) return <div className="container py-12">
        <PageHeader eyebrow="Deal Details" title="Deal unavailable" description={loadError || 'The requested deal could not be loaded.'} />
        <Link to="/deals" className="mt-5 inline-block text-primary underline">Return to deals</Link>
    </div>;

    const walletAddress = publicKey?.toBase58();
    const currentAddress = demoActive ? demoIdentity?.address : walletAddress;
    const isBuyer = demoActive ? demoDeal?.buyer === currentAddress : currentAddress === deal?.buyer;
    const isSeller = demoActive ? demoDeal?.seller === currentAddress : currentAddress === deal?.seller;

    if (demoActive && !demoDeal) return <div className="container py-12">
        <PageHeader eyebrow="Deal Details" title="Deal unavailable" description="The requested deal could not be loaded." />
        <Link to="/deals" className="mt-5 inline-block text-primary underline">Return to deals</Link>
    </div>;
    if (!demoActive && !deal) return <div className="container py-12">
        <PageHeader eyebrow="Deal Details" title="Deal unavailable" description="The requested deal could not be loaded." />
        <Link to="/deals" className="mt-5 inline-block text-primary underline">Return to deals</Link>
    </div>;

    let currentDeal: DisplayDeal;
    if (demoActive && demoDeal) {
        currentDeal = {
            id: demoDeal.id,
            title: demoDeal.title,
            description: demoDeal.description,
            buyer: demoDeal.buyer,
            seller: demoDeal.seller,
            amount: demoDeal.amountSol,
            status: demoDeal.status,
            createdAt: demoDeal.createdAt,
            deadline: demoDeal.deadline,
        };
    } else {
        currentDeal = {
            id: deal!.dealId,
            dealId: deal!.dealId,
            title: deal!.title,
            description: deal!.description,
            buyer: deal!.buyer,
            seller: deal!.seller,
            amount: lamportsToSol(deal!.amountLamports),
            status: deal!.status,
            createdAt: deal!.createdAt * 1000,
            deadline: deal!.deadline * 1000,
            address: deal!.address,
        };
    }

    const currentChainTime = demoActive ? Date.now() / 1000 : chainTime;
    const beforeDeadline = currentChainTime !== null && currentChainTime < currentDeal.deadline / 1000;
    const refundAvailable = currentChainTime !== null && currentChainTime > currentDeal.deadline / 1000;

    return <div className="container py-12 md:py-16">
        <PageHeader eyebrow={demoActive ? 'Demo Deal' : 'On-chain Deal'} title={currentDeal.title} description="Deal data and status." />
        <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className={cn('rounded-full px-3 py-1 text-sm font-semibold', currentDeal.status === 'completed' ? 'bg-success text-success-foreground' : currentDeal.status === 'funded' ? 'bg-accent text-accent-foreground' : currentDeal.status === 'deliveryConfirmed' ? 'bg-info text-info-foreground' : currentDeal.status === 'refunded' ? 'bg-neutral text-neutral-foreground' : 'bg-warning text-warning-foreground')}>
                {STATUS_LABEL[currentDeal.status]}
            </span>
            <span className="text-sm text-muted-foreground">Deal ID {currentDeal.dealId || currentDeal.id}</span>
            {!demoActive && currentDeal.address && (
                <a className="inline-flex items-center gap-1 text-sm font-medium text-primary underline" href={explorerAddressUrl(currentDeal.address)} target="_blank" rel="noreferrer">View account <ExternalLink className="h-3.5 w-3.5" /></a>
            )}
            <Button variant="outline" size="sm" onClick={() => void copyDealLink(currentDeal.id)}>{linkCopied ? 'Link copied' : 'Copy deal link'}</Button>
        </div>
        <dl className="mt-6 grid max-w-3xl gap-4 rounded-xl border border-border bg-card p-6 sm:grid-cols-2">
            <div><dt className="text-sm text-muted-foreground">Agreed amount</dt><dd className="mt-1 font-semibold">{demoActive ? `${currentDeal.amount.toFixed(2)} DEMO SOL` : formatSol(currentDeal.amount)}</dd></div>
            <div><dt className="text-sm text-muted-foreground">Delivery deadline</dt><dd className="mt-1">{formatDateTime(currentDeal.deadline / 1000)}</dd></div>
            <div><dt className="text-sm text-muted-foreground">Buyer</dt><dd className="mt-1 break-all font-mono text-sm">{currentDeal.buyer}</dd></div>
            <div><dt className="text-sm text-muted-foreground">Seller</dt><dd className="mt-1 break-all font-mono text-sm">{currentDeal.seller}</dd></div>
            <div className="sm:col-span-2"><dt className="text-sm text-muted-foreground">Description</dt><dd className="mt-1 whitespace-pre-wrap">{currentDeal.description}</dd></div>
            <div><dt className="text-sm text-muted-foreground">Created</dt><dd className="mt-1">{formatDateTime(currentDeal.createdAt / 1000)}</dd></div>
            <div><dt className="text-sm text-muted-foreground">Deal ID</dt><dd className="mt-1 break-all font-mono text-xs">{currentDeal.id}</dd></div>
        </dl>

        <section className="mt-6 max-w-3xl rounded-xl border border-border bg-card p-6">
            <h2 className="font-display text-xl font-bold">Available actions</h2>
            <Button variant="outline" size="sm" onClick={() => void refreshOnChain()} disabled={refreshing || !!action}>{refreshing ? 'Refreshing…' : 'Refresh status'}</Button>
            {!connected && !demoActive && <p className="mt-3 text-sm text-muted-foreground">Connect your wallet to act on this deal.</p>}
            {connected && !isBuyer && !isSeller && !demoActive && <p className="mt-3 text-sm text-muted-foreground">The connected wallet is not a party to this deal.</p>}
            {chainTimeError && !demoActive && <p role="alert" className="mt-3 text-sm text-destructive">{chainTimeError}</p>}
            {actionError && <p role="alert" className="mt-3 text-sm text-destructive">{actionError}</p>}
            {transaction && !demoActive && (
                <div role="status" className="mt-4 rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950">
                    <p className="font-semibold">Transaction confirmed on Devnet.</p>
                    <a className="mt-1 inline-block break-all underline" href={explorerTxUrl(transaction.signature)} target="_blank" rel="noreferrer">{transaction.signature}</a>
                    {transaction.historyWarning && <p className="mt-2">{transaction.historyWarning}</p>}
                </div>
            )}
            {connected || demoActive ? (
                <div className="mt-4 flex flex-wrap gap-3">
                    {isBuyer && currentDeal.status === 'pending' && beforeDeadline && <Button disabled={!!action} onClick={() => void runAction('fund')}>{action === 'fund' ? 'Waiting…' : 'Fund escrow'}</Button>}
                    {isSeller && currentDeal.status === 'funded' && beforeDeadline && <Button disabled={!!action} onClick={() => void runAction('confirmDelivery')}>{action === 'confirmDelivery' ? 'Waiting…' : 'Confirm delivery'}</Button>}
                    {isBuyer && currentDeal.status === 'deliveryConfirmed' && <Button disabled={!!action} onClick={() => void runAction('release')}>{action === 'release' ? 'Waiting…' : 'Release payment'}</Button>}
                    {isBuyer && currentDeal.status === 'funded' && refundAvailable && <Button variant="outline" disabled={!!action} onClick={() => void runAction('refund')}>{action === 'refund' ? 'Waiting…' : 'Refund expired deal'}</Button>}
                    {isSeller && currentDeal.status === 'funded' && !beforeDeadline && !chainTimeError && !demoActive && <p className="self-center text-sm text-muted-foreground">The delivery deadline has passed. Delivery confirmation is disabled.</p>}
                </div>
            ) : (
                <p className="mt-3 text-sm text-muted-foreground">Connect your wallet or select a demo role to act on this deal.</p>
            )}
            {action && !demoActive && <p role="status" className="mt-3 text-sm text-muted-foreground">Approve the transaction in your wallet. Success is shown only after Devnet confirms it.</p>}
            {action && demoActive && <p role="status" className="mt-3 text-sm text-muted-foreground">Demo action completed.</p>}
        </section>
        <Link to="/deals" className="mt-6 inline-block text-sm font-semibold text-primary hover:underline">Back to deals</Link>
    </div>;
};

export default DealDetails;
