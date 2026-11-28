import type { DealDraft } from '@/types/deal';
import { DEAL_LIMITS } from '@/config/solana';

export interface SavedDealDraft extends DealDraft {
    id: string;
    savedAt: number;
}

const STORAGE_KEY = 'deallock:deal-drafts:v1';
const BACKUP_FORMAT = 'deallock-drafts';
const BACKUP_VERSION = 1;

export const getSavedDrafts = (): SavedDealDraft[] => {
    try {
        const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        if (!Array.isArray(value)) return [];
        return value.filter((item): item is SavedDealDraft => {
            if (!item || typeof item !== 'object') return false;
            const draft = item as Partial<SavedDealDraft>;
            return typeof draft.id === 'string'
                && typeof draft.savedAt === 'number'
                && typeof draft.seller === 'string'
                && typeof draft.title === 'string'
                && typeof draft.description === 'string'
                && typeof draft.amountSol === 'string'
                && typeof draft.deadline === 'string';
        });
    } catch {
        return [];
    }
};

export const createDraftBackup = (): string => JSON.stringify({
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    drafts: getSavedDrafts(),
}, null, 2);

const isSavedDraft = (value: unknown): value is SavedDealDraft => {
    if (!value || typeof value !== 'object') return false;
    const draft = value as Partial<SavedDealDraft>;
    return typeof draft.id === 'string'
        && draft.id.length > 0
        && draft.id.length <= 128
        && typeof draft.savedAt === 'number'
        && Number.isFinite(draft.savedAt)
        && draft.savedAt > 0
        && typeof draft.seller === 'string'
        && draft.seller.length <= 128
        && typeof draft.title === 'string'
        && new TextEncoder().encode(draft.title).length <= DEAL_LIMITS.TITLE_MAX
        && typeof draft.description === 'string'
        && new TextEncoder().encode(draft.description).length <= DEAL_LIMITS.DESCRIPTION_MAX
        && typeof draft.amountSol === 'string'
        && /^\d+(\.\d{1,9})?$/.test(draft.amountSol)
        && typeof draft.deadline === 'string'
        && !Number.isNaN(new Date(draft.deadline).getTime());
};

export const importDraftBackup = (contents: string): { imported: number; skipped: number } => {
    const backup: unknown = JSON.parse(contents);
    if (!backup || typeof backup !== 'object') throw new Error('This is not a DealLock backup.');
    const data = backup as { format?: unknown; version?: unknown; drafts?: unknown };
    if (data.format !== BACKUP_FORMAT || data.version !== BACKUP_VERSION || !Array.isArray(data.drafts)) {
        throw new Error('Unsupported backup format or version.');
    }

    const saved = getSavedDrafts();
    const knownIds = new Set(saved.map((draft) => draft.id));
    const imported = data.drafts.filter((draft): draft is SavedDealDraft => {
        if (!isSavedDraft(draft) || knownIds.has(draft.id)) return false;
        knownIds.add(draft.id);
        return true;
    });

    if (imported.length > 0) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([...imported, ...saved]));
    }

    return { imported: imported.length, skipped: data.drafts.length - imported.length };
};

const createDraftId = (): string => {
    if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint32Array(4));
    return Array.from(bytes, (part) => part.toString(16).padStart(8, '0')).join('');
};

export const saveDraft = (draft: DealDraft): SavedDealDraft => {
    const saved: SavedDealDraft = { ...draft, id: createDraftId(), savedAt: Date.now() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify([saved, ...getSavedDrafts()]));
    return saved;
};

export const updateDraft = (id: string, draft: DealDraft): void => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(getSavedDrafts().map((saved) => saved.id === id ? { ...saved, ...draft } : saved)));
};

export const deleteDraft = (id: string): void => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(getSavedDrafts().filter((draft) => draft.id !== id)));
};
