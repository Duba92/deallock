import { ExternalLink, ShieldAlert } from 'lucide-react';
import { CONTRACT_SOURCE_NOTICE, explorerAddressUrl, PROGRAM_ID } from '@/config/solana';

export const ProgramStatusNotice = () => (
    <div role="status" className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div className="min-w-0">
            <p className="font-semibold">Solana Devnet escrow</p>
            <p className="mt-1 leading-relaxed">{CONTRACT_SOURCE_NOTICE} The deployed binary has not been independently matched to the repository Rust source; use test SOL only.</p>
            <a
                href={explorerAddressUrl(PROGRAM_ID)}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1 font-medium underline underline-offset-2"
            >
                View Devnet program <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
        </div>
    </div>
);
