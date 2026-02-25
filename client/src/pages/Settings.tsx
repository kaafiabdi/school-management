import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';
import {
    User,
    Bell,
    Shield,
    Smartphone,
    Mail,
    Camera,
    Save,
    ChevronRight,
    School
} from 'lucide-react';
import { getImageUrl } from '../utils/getImageUrl';

const Settings = () => {
    const { user }: any = useAuth();
    const { schoolName, logoUrl, updateSettings } = useSettings();
    const [activeTab, setActiveTab] = useState<'profile' | 'school' | 'security' | 'notifications'>('profile');
    const [saving, setSaving] = useState(false);

    // School Settings State
    const [tempSchoolName, setTempSchoolName] = useState(schoolName);
    const [tempLogoUrl, setTempLogoUrl] = useState(logoUrl);

    useEffect(() => {
        setTempSchoolName(schoolName);
        setTempLogoUrl(logoUrl);
    }, [schoolName, logoUrl]);

    const tabs = [
        { id: 'profile', label: 'Profile Settings', icon: User },
        { id: 'school', label: 'School Settings', icon: School },
        { id: 'security', label: 'Security & Password', icon: Shield },
        { id: 'notifications', label: 'Notification Preferences', icon: Bell },
    ];

    const handleSave = () => {
        setSaving(true);
        // Simulate API call
        setTimeout(() => setSaving(false), 1000);
    };

    const handleSaveSchoolSettings = () => {
        setSaving(true);
        updateSettings(tempSchoolName, tempLogoUrl);
        setTimeout(() => setSaving(false), 500);
    };

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Settings</h1>
                <p className="text-slate-500 font-medium italic">Manage your account and preferences</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
                {/* Navigation Sidebar */}
                <Card className="lg:col-span-1 p-2 border-none shadow-blue-900/5" noPadding>
                    <nav className="space-y-1">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`w-full flex items-center gap-3 px-5 py-4 rounded-xl text-sm font-bold transition-all ${activeTab === tab.id
                                    ? 'bg-blue-50/50 text-primary'
                                    : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50/50'
                                    }`}
                            >
                                <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? 'text-primary' : 'text-slate-400'}`} />
                                {tab.label}
                                {activeTab === tab.id && <ChevronRight className="w-4 h-4 ml-auto" />}
                            </button>
                        ))}
                    </nav>
                </Card>

                {/* Main Content */}
                <div className="lg:col-span-3 space-y-6">
                    {activeTab === 'profile' && (
                        <div className="space-y-6">
                            <Card className="border-none shadow-blue-900/5 p-8" noPadding>
                                <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
                                    <div className="relative group">
                                        <div className="w-32 h-32 bg-slate-100 rounded-[2.5rem] flex items-center justify-center border-4 border-white shadow-xl overflow-hidden">
                                            {user?.image ? (
                                                <img src={getImageUrl(user.image)} alt="Profile" className="w-full h-full object-cover" />
                                            ) : (
                                                <User className="w-12 h-12 text-slate-300" />
                                            )}
                                        </div>
                                        <button className="absolute bottom-0 right-0 p-3 bg-primary text-white rounded-2xl shadow-lg hover:scale-110 transition-transform border-4 border-white">
                                            <Camera className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <div className="flex-1 text-center md:text-left pt-2">
                                        <h3 className="text-2xl font-black text-slate-900">{user?.name}</h3>
                                        <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mt-1 mb-4">{user?.role} Account</p>
                                        <div className="flex flex-wrap justify-center md:justify-start gap-4">
                                            <div className="px-4 py-2 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-2">
                                                <Mail className="w-3 h-3 text-slate-400" />
                                                <span className="text-xs font-bold text-slate-600">{user?.email}</span>
                                            </div>
                                            <div className="px-4 py-2 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-2">
                                                <Shield className="w-3 h-3 text-slate-400" />
                                                <span className="text-xs font-bold text-slate-600">ID: #{user?.id}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Card>

                            <Card title="Personal Information" className="border-none shadow-blue-900/5 p-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <Input label="Full Name" defaultValue={user?.name} placeholder="John Doe" />
                                    <Input label="Email Address" defaultValue={user?.email} placeholder="john@example.com" disabled />
                                    <Input label="Phone Number" placeholder="+252 61XXXXXXX" />
                                    <Input label="Address" placeholder="Mogadishu, Somalia" />
                                </div>
                                <div className="mt-8 flex justify-end">
                                    <Button onClick={handleSave} isLoading={saving} className="px-8 rounded-xl font-bold flex items-center gap-2">
                                        <Save className="w-4 h-4" />
                                        Save Changes
                                    </Button>
                                </div>
                            </Card>
                        </div>
                    )}

                    {activeTab === 'school' && (
                        <Card title="School Branding" className="border-none shadow-blue-900/5 p-8">
                            <div className="max-w-md space-y-6">
                                <p className="text-sm text-slate-500">
                                    Customize your school's appearance. These settings are saved locally in your browser.
                                </p>
                                <div className="space-y-4">
                                    <label className="block text-sm font-bold text-slate-700">School Name</label>
                                    <input
                                        type="text"
                                        value={tempSchoolName}
                                        onChange={(e) => setTempSchoolName(e.target.value)}
                                        className="block w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none font-medium"
                                        placeholder="Enter School Name"
                                    />
                                </div>
                                <div className="space-y-4">
                                    <label className="block text-sm font-bold text-slate-700">Logo URL</label>
                                    <input
                                        type="text"
                                        value={tempLogoUrl}
                                        onChange={(e) => setTempLogoUrl(e.target.value)}
                                        className="block w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none font-medium"
                                        placeholder="https://example.com/logo.png"
                                    />
                                    <p className="text-xs text-slate-400">Leave empty to use default icon.</p>
                                </div>

                                <div className="pt-4 flex justify-end">
                                    <Button onClick={handleSaveSchoolSettings} isLoading={saving} className="px-8 rounded-xl font-bold flex items-center gap-2">
                                        <Save className="w-4 h-4" />
                                        Update Branding
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    )}

                    {activeTab === 'security' && (
                        <Card title="Security Settings" className="border-none shadow-blue-900/5 p-8">
                            <div className="max-w-md space-y-6">
                                <Input label="Current Password" type="password" placeholder="••••••••" />
                                <Input label="New Password" type="password" placeholder="••••••••" />
                                <Input label="Confirm New Password" type="password" placeholder="••••••••" />

                                <div className="pt-4">
                                    <Button variant="outline" className="w-full justify-center rounded-xl font-bold py-4">
                                        Update Password
                                    </Button>
                                </div>

                                <div className="pt-8 border-t border-slate-50">
                                    <h4 className="text-xs font-black text-rose-500 uppercase tracking-widest mb-4">Danger Zone</h4>
                                    <button className="text-sm font-bold text-slate-400 hover:text-rose-500 transition-colors">
                                        Deactivate my account
                                    </button>
                                </div>
                            </div>
                        </Card>
                    )}

                    {activeTab === 'notifications' && (
                        <Card title="Notifications" className="border-none shadow-blue-900/5 p-8">
                            <div className="space-y-6">
                                {[
                                    { label: 'Attendance Alerts', desc: 'Get notified when absence is recorded', icon: Bell },
                                    { label: 'Exam Results', desc: 'Get notified when results are published', icon: Smartphone },
                                    { label: 'Fee Remainders', desc: 'Receive payment deadline notifications', icon: Mail },
                                ].map((item, i) => (
                                    <div key={i} className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-2xl transition-colors border border-transparent hover:border-slate-100">
                                        <div className="flex gap-4">
                                            <div className="p-3 bg-white rounded-xl shadow-sm border border-slate-100">
                                                <item.icon className="w-4 h-4 text-primary" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-900">{item.label}</p>
                                                <p className="text-xs text-slate-500 font-medium">{item.desc}</p>
                                            </div>
                                        </div>
                                        <div className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" className="sr-only peer" defaultChecked />
                                            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Settings;
