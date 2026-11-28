import { Briefcase, FilePlus2, History, LayoutDashboard, Settings, Sparkles, type LucideIcon } from 'lucide-react';

export interface NavItem {
    to: string;
    label: string;
    /** Short label used in the mobile bottom bar. */
    shortLabel: string;
    icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
    { to: '/dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
    { to: '/create', label: 'Create Deal', shortLabel: 'Create', icon: FilePlus2 },
    { to: '/deals', label: 'My Deals', shortLabel: 'Deals', icon: Briefcase },
    { to: '/history', label: 'Transaction History', shortLabel: 'History', icon: History },
    { to: '/assistant', label: 'AI Deal Assistant', shortLabel: 'Assistant', icon: Sparkles },
    { to: '/settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];