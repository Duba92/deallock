export interface NavItem {
    to: string;
    label: string;
}

export const NAV_ITEMS: NavItem[] = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/create', label: 'Create Deal' },
    { to: '/deals', label: 'My Deals' },
    { to: '/history', label: 'Transaction History' },
    { to: '/assistant', label: 'AI Deal Assistant' },
    { to: '/settings', label: 'Settings' },
];