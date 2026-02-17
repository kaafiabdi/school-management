import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';

const Layout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const closeSidebar = () => {
        setIsSidebarOpen(false);
    };

    return (
        <div className="h-screen bg-slate-50 font-sans flex flex-col overflow-hidden">
            {/* Mobile Sidebar (Drawer) */}
            <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />

            {/* Header (Always Top) */}
            <Header toggleSidebar={toggleSidebar} />

            {/* Main Content Area */}
            <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 scroll-smooth">
                <div className="max-w-[1600px] mx-auto w-full">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default Layout;
