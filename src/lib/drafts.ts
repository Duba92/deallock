import type { DealDraft } from '@/types/deal';

export interface SavedDealDraft extends DealDraft {
    id: string;
    savedAt: number;
}

const STORAGE_KEY = 'deallock:deal-drafts:v1';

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

