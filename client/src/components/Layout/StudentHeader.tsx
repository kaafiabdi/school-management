import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

interface StudentHeaderProps {
    toggleSidebar: () => void;
}

const StudentHeader: React.FC<StudentHeaderProps> = ({ toggleSidebar }) => {
    const { user } = useAuth();
    const { schoolName, logoUrl } = useSettings();
    const navigate = useNavigate();

    return (
        <header className="bg-emerald-600 text-white h-16 sticky top-0 z-40 w-full">
            <div className="h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={toggleSidebar} className="lg:hidden p-2 text-white/90 hover:text-white/100 rounded-md">
                        <Menu className="w-6 h-6" />
                    </button>

                    <div onClick={() => navigate('/')} className="flex items-center gap-3 cursor-pointer">
                        <div className="w-9 h-9 bg-white/10 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                            {logoUrl ? <img src={logoUrl} alt="logo" className="w-6 h-6 object-contain" /> : <span>SM</span>}
                        </div>
                        <div className="hidden sm:block">
                            <h1 className="font-bold text-sm">{schoolName}</h1>
                            <p className="text-xs opacity-90">Student Portal</p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <button className="p-2 text-white/90 hover:text-white/100 rounded-md">
                        <Bell className="w-5 h-5" />
                    </button>

                    <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/profile')}>
                        <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center text-white font-bold">{user?.name?.charAt(0) || 'S'}</div>
                        <div className="hidden sm:block text-right">
                            <p className="text-sm font-semibold">{user?.name?.split(' ')[0]}</p>
                            <p className="text-xs opacity-80">{user?.role}</p>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default StudentHeader;
