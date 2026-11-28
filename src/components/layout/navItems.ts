import { Briefcase, FilePlus2, History, LayoutDashboard, Settings, Sparkles, type LucideIcon } from 'lucide-react';

export interface NavItem {
    to: string;
    label: string;
    /** Short label used in the mobile bottom bar. */
    shortLabel: string;
    icon: LucideIcon;
    /** Whether the item appears in the mobile bottom bar. */
    mobile: boolean;
}

export const NAV_ITEMS: NavItem[] = [
    { to: '/dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard, mobile: true },
    { to: '/create', label: 'Create Deal', shortLabel: 'Create', icon: FilePlus2, mobile: true },
    { to: '/deals', label: 'My Deals', shortLabel: 'Deals', icon: Briefcase, mobile: true },
    { to: '/history', label: 'Transactions', shortLabel: 'History', icon: History, mobile: true },
    { to: '/assistant', label: 'AI Assistant', shortLabel: 'Assistant', icon: Sparkles, mobile: false },
    { to: '/settings', label: 'Settings', shortLabel: 'Settings', icon: Settings, mobile: true },
];

export const MOBILE_NAV_ITEMS = NAV_ITEMS.filter((item) => item.mobile);

export const isNavItemActive = (pathname: string, item: Pick<NavItem, 'to'>): boolean => {
    if (item.to === '/dashboard') return pathname === '/' || pathname === '/dashboard';
    if (item.to === '/deals') return pathname === '/deals' || pathname.startsWith('/deals/');
    return pathname === item.to;
};