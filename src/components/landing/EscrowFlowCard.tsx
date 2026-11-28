import { motion } from 'framer-motion';
import { ArrowDown, CheckCircle2, Clock, Lock, RotateCcw } from 'lucide-react';

/**
 * Illustrative diagram of the escrow lifecycle (not live data).
 * Mirrors the four on-chain instructions of the DealLock program.
 */
export const EscrowFlowCard = () => (
    <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.25, ease: [0.4, 0, 0.2, 1] }}
        className="relative rounded-2xl border border-border bg-card p-5 shadow-lift sm:p-6"
    >
        <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">How a deal moves</p>
            <span className="rounded-full bg-neutral-soft px-2.5 py-1 text-[11px] font-medium text-neutral">
                Diagram
            </span>
        </div>

        <div className="mt-5 space-y-2">
            <FlowRow role="Buyer" detail="Creates the deal and deposits SOL" />
            <Connector />
            <div className="rounded-xl border border-primary/20 bg-accent p-4">
                <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                        <Lock className="h-5 w-5" />
                    </span>
                    <div>
                        <p className="font-display font-bold text-accent-foreground">Escrow vault (PDA)</p>
                        <p className="text-sm text-muted-foreground">Controlled by the program, not a person</p>
                    </div>
                </div>
            </div>
            <Connector />
            <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-success/25 bg-success-soft p-3.5">
                    <CheckCircle2 className="h-4 w-4 text-success" />
                    <p className="mt-2 text-sm font-semibold text-foreground">Release</p>
                    <p className="text-xs leading-snug text-muted-foreground">Buyer confirms delivery and funds go to seller</p>
                </div>
                <div className="rounded-xl border border-border bg-muted p-3.5">
                    <RotateCcw className="h-4 w-4 text-neutral" />
                    <p className="mt-2 text-sm font-semibold text-foreground">Refund</p>
                    <p className="text-xs leading-snug text-muted-foreground">Deadline passes and funds go back to buyer</p>
                </div>
            </div>
        </div>

        <div className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            Deadline and status are checked on-chain
        </div>
    </motion.div>
);

const FlowRow = ({ role, detail }: { role: string; detail: string }) => (
    <div className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3">
        <span className="text-sm font-semibold text-foreground">{role}</span>
        <span className="text-right text-xs text-muted-foreground">{detail}</span>
    </div>
);

const Connector = () => (
    <div className="flex justify-center py-0.5 text-muted-foreground/60">
        <ArrowDown className="h-4 w-4" />
    </div>
);
