import React, { useState } from 'react';
import { useNavigate, useLocation, NavLink } from 'react-router-dom';
import {
    Bell,
    Search,
    Settings,
    HelpCircle,
    ChevronDown,
    User,
    LogOut,
    Menu,
    GraduationCap,
    LayoutDashboard,
    Users,
    BookOpen,
    Calendar,
    DollarSign,
    FileText,
    Clock
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

interface HeaderProps {
    toggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ toggleSidebar }) => {
    const { user, logout } = useAuth();
    const { schoolName, logoUrl } = useSettings();
    const navigate = useNavigate();
    const location = useLocation();
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

    const handleLogout = () => {
        logout();
        navigate('/login');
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
        }
    ];

    const filteredGroups = menuGroups.map(group => ({
        ...group,
        items: group.items.filter(item => item.roles.includes(user?.role || ''))
    })).filter(group => group.items.length > 0);

    return (
        <header className="bg-white border-b border-slate-200 h-20 sticky top-0 z-40 w-full shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)]">
            <div className="h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">

                {/* Left: Logo & Navigation */}
                <div className="flex-1 flex items-center gap-8">
                    {/* Logo Section */}
                    <div className="flex items-center gap-3 cursor-pointer shrink-0" onClick={() => navigate('/')}>
                        <div className="w-10 h-10 bg-primary text-white rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/20 shrink-0">
                            {logoUrl ? (
                                <img src={logoUrl} alt="Logo" className="w-6 h-6 object-contain" />
                            ) : (
                                <GraduationCap className="w-6 h-6" />
                            )}
                        </div>
                        <div className="hidden lg:block overflow-hidden max-w-[150px]">
                            <h1 className="font-extrabold text-lg text-slate-900 tracking-tight truncate leading-tight">
                                {schoolName}
                            </h1>
                            <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400 truncate">
                                Management
                            </p>
                        </div>
                    </div>

                    {/* Desktop Navigation - Centered */}
                    <nav className="hidden lg:flex flex-1 items-center justify-center gap-1">
                        {filteredGroups.map((group) => (
                            <div
                                key={group.title}
                                className="relative group"
                                onMouseEnter={() => setActiveDropdown(group.title)}
                                onMouseLeave={() => setActiveDropdown(null)}
                            >
                                {group.items.length === 1 && group.title === 'Overview' ? (
                                    (() => {
                                        const Icon = group.items[0].icon;
                                        return (
                                            <NavLink
                                                to={group.items[0].path}
                                                className={({ isActive }) => `
                                                    px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all duration-200
                                                    ${isActive
                                                        ? 'bg-primary/10 text-primary'
                                                        : 'text-slate-600 hover:bg-slate-50 hover:text-primary'}
                                                `}
                                            >
                                                <Icon className="w-4 h-4" />
                                                {group.items[0].label}
                                            </NavLink>
                                        );
                                    })()
                                ) : (
                                    <>
                                        <button
                                            className={`
                                                px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all duration-200
                                                ${activeDropdown === group.title || group.items.some(item => location.pathname === item.path)
                                                    ? 'bg-primary/10 text-primary'
                                                    : 'text-slate-600 hover:bg-slate-50 hover:text-primary'}
                                            `}
                                        >
                                            {group.title}
                                            <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${activeDropdown === group.title ? 'rotate-180' : ''}`} />
                                        </button>

                                        {/* Dropdown Content */}
                                        <div className={`
                                            absolute top-full left-0 mt-1 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50
                                            transition-all duration-200 origin-top
                                            ${activeDropdown === group.title ? 'opacity-100 scale-100 translate-y-0 visible' : 'opacity-0 scale-95 -translate-y-2 invisible'}
                                        `}>
                                            {group.items.map((item) => {
                                                const Icon = item.icon;
                                                return (
                                                    <NavLink
                                                        key={item.path}
                                                        to={item.path}
                                                        className={({ isActive }) => `
                                                            flex items-center px-4 py-2.5 text-sm font-medium transition-colors
                                                            ${isActive
                                                                ? 'text-primary bg-primary/5'
                                                                : 'text-slate-600 hover:bg-slate-50 hover:text-primary'}
                                                        `}
                                                    >
                                                        <Icon className="w-4 h-4 mr-3" />
                                                        {item.label}
                                                    </NavLink>
                                                );
                                            })}
                                        </div>
                                    </>
                                )}
                            </div>
                        ))}
                    </nav>

                    {/* Mobile Menu Toggle */}
                    <button
                        onClick={toggleSidebar}
                        className="lg:hidden p-2 text-slate-400 hover:text-primary hover:bg-blue-50 rounded-xl transition-colors"
                    >
                        <Menu className="w-6 h-6" />
                    </button>
                </div>

                {/* Right: Search & Actions */}
                <div className="flex items-center gap-4">
                    {/* Search Bar - hidden on mobile, smaller on tablet */}
                    <div className="hidden xl:flex relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                        </div>
                        <input
                            type="text"
                            className="block w-48 xl:w-64 pl-10 pr-3 py-2 border border-slate-200 rounded-xl leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary sm:text-sm transition-all shadow-inner"
                            placeholder="Search..."
                        />
                    </div>

                    {/* Notifications */}
                    <button className="relative p-2.5 text-slate-400 hover:text-primary hover:bg-blue-50 rounded-xl transition-colors border border-transparent hover:border-slate-100">
                        <Bell className="w-5 h-5" />
                        <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white"></span>
                    </button>

                        {/* Quick logout for students (visible next to profile for easy access) */}
                        {user?.role && user.role.toString().toLowerCase() === 'student' && (
                            <button onClick={handleLogout} className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-rose-500 bg-rose-50 rounded-lg hover:bg-rose-100 transition ml-2">
                                <LogOut className="w-4 h-4" />
                                <span className="hidden sm:inline">Logout</span>
                            </button>
                        )}

                    {/* Profile Dropdown */}
                    <div className="relative">
                        <button
                            onClick={() => setIsProfileOpen(!isProfileOpen)}
                            className="flex items-center gap-3 pl-2 pr-1 py-1 rounded-full border border-slate-100 hover:border-slate-200 hover:shadow-md transition-all cursor-pointer bg-white"
                        >
                            <div className="w-8 h-8 xl:w-9 xl:h-9 bg-gradient-to-br from-primary to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md">
                                {user?.name?.charAt(0) || 'U'}
                            </div>
                            <div className="hidden xs:block md:block text-left mr-1 xl:mr-2">
                                <p className="text-xs xl:text-sm font-bold text-slate-900 leading-none">{user?.name?.split(' ')[0]}</p>
                            </div>
                            <ChevronDown className={`w-3 h-3 xl:w-4 xl:h-4 text-slate-400 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {/* Dropdown Menu */}
                        {isProfileOpen && (
                            <>
                                <div className="fixed inset-0 z-10" onClick={() => setIsProfileOpen(false)}></div>
                                <div className="absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 py-2 z-20 animate-in fade-in slide-in-from-top-2 duration-200">
                                    <div className="px-4 py-3 border-b border-slate-50">
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Signed in as</p>
                                        <p className="text-sm font-bold text-slate-900 truncate">{user?.email}</p>
                                        <p className="text-[10px] text-primary font-bold uppercase tracking-wider mt-1">{user?.role}</p>
                                    </div>

                                    <div className="py-2">
                                        <button onClick={() => { navigate('/settings'); setIsProfileOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-primary flex items-center gap-3 transition-colors">
                                            <User className="w-4 h-4" /> Profile
                                        </button>
                                        <button onClick={() => { navigate('/settings'); setIsProfileOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-primary flex items-center gap-3 transition-colors">
                                            <Settings className="w-4 h-4" /> Settings
                                        </button>
                                        <button className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-primary flex items-center gap-3 transition-colors">
                                            <HelpCircle className="w-4 h-4" /> Help Center
                                        </button>
                                    </div>

                                    <div className="border-t border-slate-50 pt-2 pb-1">
                                        <button
                                            onClick={handleLogout}
                                            className="w-full text-left px-4 py-2.5 text-sm font-bold text-rose-500 hover:bg-rose-50 flex items-center gap-3 transition-colors"
                                        >
                                            <LogOut className="w-4 h-4" />
                                            Sign out
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;

