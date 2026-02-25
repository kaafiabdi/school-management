import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    GraduationCap,
    BookOpen,
    Calendar,
    DollarSign,
    FileText,
    Clock,
    Settings as SettingsIcon,
    ChevronDown,
    ChevronRight,
    X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
    const { user } = useAuth();
    const { schoolName, logoUrl } = useSettings();
    // const location = useLocation();

    // State for expanded groups
    const [expandedGroups, setExpandedGroups] = useState<string[]>(['Academic', 'People', 'Administration', 'System']);

    const toggleGroup = (group: string) => {
        setExpandedGroups(prev =>
            prev.includes(group)
                ? prev.filter(g => g !== group)
                : [...prev, group]
        );
    };

    const menuGroups = [
        {
            title: 'Overview',
            items: [
                { icon: LayoutDashboard, label: 'Dashboard', path: '/', roles: ['admin', 'teacher', 'student', 'parent'] }
            ]
        },
        {
            title: 'Academic',
            items: [
                { icon: BookOpen, label: 'Classes', path: '/classes', roles: ['admin', 'teacher'] },
                { icon: BookOpen, label: 'Subjects', path: '/subjects', roles: ['admin', 'teacher'] },
                { icon: Clock, label: 'Timetable', path: '/timetable', roles: ['admin', 'teacher', 'student', 'parent'] }
            ]
        },
        {
            title: 'People',
            items: [
                { icon: Users, label: 'Students', path: '/students', roles: ['admin', 'teacher'] },
                { icon: GraduationCap, label: 'Teachers', path: '/teachers', roles: ['admin'] }
            ]
        },
        {
            title: 'Administration',
            items: [
                { icon: Calendar, label: 'Attendance', path: '/attendance', roles: ['admin', 'teacher', 'student', 'parent'] },
                { icon: DollarSign, label: 'Fees', path: '/fees', roles: ['admin', 'student', 'parent'] },
                { icon: FileText, label: 'Exams', path: '/exams', roles: ['admin', 'teacher', 'student', 'parent'] }
            ]
        },
        {
            title: 'System',
            items: [
                { icon: SettingsIcon, label: 'Settings', path: '/settings', roles: ['admin', 'teacher', 'student', 'parent'] }
            ]
        }
    ];

    // Filter groups based on permission and emptiness
    const filteredGroups = menuGroups.map(group => ({
        ...group,
        items: group.items.filter(item => item.roles.includes(user?.role || ''))
    })).filter(group => group.items.length > 0);

    // Student-specific compact menu
    const studentMenu = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        { icon: FileText, label: 'Results', path: '/exams' },
        { icon: Calendar, label: 'Attendance', path: '/attendance' },
        { icon: DollarSign, label: 'Fees', path: '/fees' },
        { icon: Clock, label: 'Timetable', path: '/timetable' },
        { icon: SettingsIcon, label: 'Profile', path: '/profile' }
    ];

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden backdrop-blur-sm"
                    onClick={onClose}
                />
            )}

            <aside
                className={`
                    fixed inset-y-0 left-0 z-50
                    w-72 bg-white border-r border-slate-200 shadow-xl
                    transform transition-transform duration-300 ease-in-out
                    flex flex-col
                    ${isOpen ? 'translate-x-0' : '-translate-x-full'}
                `}
            >
                {/* Logo Section */}
                <div className="h-20 flex items-center px-6 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary text-white rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/20 shrink-0">
                            {logoUrl ? (
                                <img src={logoUrl} alt="Logo" className="w-6 h-6 object-contain" />
                            ) : (
                                <GraduationCap className="w-6 h-6" />
                            )}
                        </div>
                        <div className="overflow-hidden">
                            <h1 className="font-extrabold text-lg text-slate-900 tracking-tight truncate">
                                {schoolName}
                            </h1>
                            <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400 truncate">
                                Management System
                            </p>
                        </div>
                    </div>
                    {/* Close Button (Mobile) */}
                    <button
                        onClick={onClose}
                        className="lg:hidden ml-auto p-2 text-slate-400 hover:text-rose-500 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Navigation Items */}
                <div className="flex-1 overflow-y-auto py-6 px-4 space-y-6 custom-scrollbar">
                    {user?.role === 'student' ? (
                        <div className="space-y-1">
                            {studentMenu.map(item => (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => window.innerWidth < 1024 && onClose()}
                                    className={({ isActive }) => `
                                        flex items-center px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group
                                        ${isActive
                                            ? 'bg-primary text-white shadow-md shadow-blue-500/20'
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-primary'
                                        }
                                    `}
                                >
                                    <item.icon className="w-5 h-5 mr-3 opacity-90" />
                                    {item.label}
                                    <ChevronRight className={`ml-auto w-4 h-4 opacity-0 -translate-x-2 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0`} />
                                </NavLink>
                            ))}
                        </div>
                    ) : (
                        filteredGroups.map((group) => (
                            <div key={group.title}>
                                {/* Group Header (only if not Overview, or just style it differently) */}
                                {group.title !== 'Overview' ? (
                                    <button
                                        onClick={() => toggleGroup(group.title)}
                                        className="w-full flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-2 hover:text-slate-600 transition-colors"
                                    >
                                        {group.title}
                                        {expandedGroups.includes(group.title) ? (
                                            <ChevronDown className="w-3 h-3" />
                                        ) : (
                                            <ChevronRight className="w-3 h-3" />
                                        )}
                                    </button>
                                ) : null}

                                {/* Group Items */}
                                <div className={`space-y-1 ${(group.title !== 'Overview' && !expandedGroups.includes(group.title)) ? 'hidden' : ''}`}>
                                    {group.items.map((item) => (
                                        <NavLink
                                            key={item.path}
                                            to={item.path}
                                            onClick={() => window.innerWidth < 1024 && onClose()}
                                            className={({ isActive }) => `
                                                flex items-center px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group
                                                ${isActive
                                                    ? 'bg-primary text-white shadow-md shadow-blue-500/20'
                                                    : 'text-slate-600 hover:bg-slate-50 hover:text-primary'
                                                }
                                            `}
                                        >
                                            <item.icon className="w-5 h-5 mr-3 opacity-90" />
                                            {item.label}
                                            <ChevronRight className={`ml-auto w-4 h-4 opacity-0 -translate-x-2 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0`} />
                                        </NavLink>
                                    ))}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* User Profile Summary (Bottom) */}
                <div className="p-4 border-t border-slate-100 bg-slate-50/50">
                    <div className="flex items-center gap-3 px-2">
                        <div className="w-9 h-9 bg-gradient-to-br from-primary to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md">
                            {user?.name?.charAt(0) || 'U'}
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-bold text-slate-900 truncate">{user?.name}</p>
                            <p className="text-[10px] text-primary font-black uppercase tracking-wider truncate">{user?.role}</p>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
