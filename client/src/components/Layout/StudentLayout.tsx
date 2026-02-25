import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import StudentHeader from './StudentHeader';
import Sidebar from './Sidebar';

const StudentLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
    const closeSidebar = () => setIsSidebarOpen(false);

    return (
        <div className="h-screen bg-emerald-50 font-sans flex flex-col overflow-hidden">
            <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />
            <StudentHeader toggleSidebar={toggleSidebar} />

            <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 scroll-smooth">
                <div className="max-w-[1100px] mx-auto w-full">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default StudentLayout;
