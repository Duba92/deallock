export interface NavItem {
    to: string;
    label: string;
}

export const NAV_ITEMS: NavItem[] = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/create', label: 'Create Deal' },
    { to: '/assistant', label: 'AI Assistant' },
    { to: '/deals', label: 'My Deals' },
    { to: '/history', label: 'History' },
    { to: '/about', label: 'How It Works' },
];
