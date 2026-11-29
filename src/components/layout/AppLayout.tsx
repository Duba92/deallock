
import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';
import { MobileTopBar } from './MobileTopBar';

export const AppLayout = () => {
    const { pathname } = useLocation();

    useEffect(() => {
        window.scrollTo({ top: 0 });
    }, [pathname]);

    return (
        <div className="min-h-screen bg-background">
            <Sidebar className="hidden lg:flex" />

            <div className="flex min-h-screen flex-col lg:pl-64">
                <MobileTopBar className="lg:hidden" />

                <main className="flex-1 pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
                    <Outlet />
                </main>
            </div>

            <BottomNav className="lg:hidden" />
        </div>
    );
};
