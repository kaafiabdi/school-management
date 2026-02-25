import { useState, useEffect } from 'react';
import api from '../services/api';
import Card from '../components/Card';
import {
    Users,
    GraduationCap,
    BookOpen,
    DollarSign,
    Activity,
    Plus,
    Clock,
    LayoutDashboard,
    ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchStats = async () => {
        try {
            setError(null);
            const response = await api.get('/dashboard/stats');
            setData(response.data);
        } catch (error: any) {
            console.error("Error fetching live dashboard stats:", error);
            setError(error.response?.data?.message || "Xogta lama soo dhaamin karo (Unable to fetch data).");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
        // Live Sync: Refresh every 30 seconds
        const interval = setInterval(fetchStats, 30000);
        return () => clearInterval(interval);
    }, []);

    if (loading && !data) {
        return (
            <div className="h-full flex flex-col items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
                <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Lagu xirayaa Database-ka (Connecting...)</p>
            </div>
        );
    }

    if (error && !data) {
        return (
            <div className="h-full flex flex-col items-center justify-center min-h-[400px] text-center p-6">
                <div className="bg-red-50 p-4 rounded-full mb-4">
                    <Activity className="w-8 h-8 text-red-500" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Cilad baa dhacday</h3>
                <p className="text-slate-500 mb-6 max-w-md">{error}</p>
                <button
                    onClick={fetchStats}
                    className="px-6 py-2 bg-primary text-white rounded-full font-bold hover:bg-primary/90 transition-all shadow-lg shadow-blue-500/20"
                >
                    Ku celi (Retry)
                </button>
            </div>
        );
    }

    const StatCard = ({ title, value, icon: Icon, color, subtitle }: any) => (
        <Card className="p-8 border-none shadow-sm hover:shadow-xl transition-all duration-300 group overflow-hidden relative">
            <div className={`absolute -right-4 -top-4 p-4 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity ${color} transform rotate-12 pointer-events-none`}>
                <Icon className="w-24 h-24" />
            </div>
            <div className="flex items-center gap-6">
                <div className={`p-4 rounded-2xl ${color} bg-opacity-10 text-opacity-100 group-hover:scale-110 transition-transform duration-500`}>
                    <Icon className={`w-8 h-8 ${color.replace('bg-', 'text-')}`} />
                </div>
                <div>
                    <p className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em] mb-1">{title}</p>
                    <h3 className="text-4xl font-black text-slate-900 tracking-tight">{value}</h3>
                    <p className="text-[10px] text-slate-500 mt-1 font-medium italic">{subtitle}</p>
                </div>
            </div>
        </Card>
    );

    return (
        <div className="space-y-10 pb-16 fade-in px-4 md:px-0">
            {/* Simple Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <LayoutDashboard className="w-5 h-5 text-primary" />
                        <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em]">System Control</span>
                    </div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter">School Overview</h1>
                    <p className="text-slate-500 font-medium mt-1">Real-time statistics directly from the institution database.</p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                    <span className="text-[10px] font-black uppercase tracking-widest">Live Sync Active</span>
                </div>
            </div>

            {/* Main KPI Grid - Extremely Simple */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Ardayda (Students)"
                    value={data?.stats?.students || 0}
                    icon={Users}
                    color="bg-blue-600"
                    subtitle="Warta guud ee ardayda"
                />
                <StatCard
                    title="Macallimiinta (Faculty)"
                    value={data?.stats?.teachers || 0}
                    icon={GraduationCap}
                    color="bg-indigo-600"
                    subtitle="Warta guud ee macallimiinta"
                />
                <StatCard
                    title="Fasallada (Classes)"
                    value={data?.stats?.classes || 0}
                    icon={BookOpen}
                    color="bg-amber-500"
                    subtitle="Fasallada firfircoon"
                />
                <StatCard
                    title="Dakhliga (Revenue)"
                    value={`$${(data?.financial?.totalRevenue || 0).toLocaleString()}`}
                    icon={DollarSign}
                    color="bg-emerald-600"
                    subtitle="Dakhliga dugsiga"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Simplified Activity Feed */}
                <div className="lg:col-span-2">
                    <Card title="System Activity" className="border-none shadow-sm min-h-[400px]">
                        <div className="space-y-6 pt-4">
                            {data?.recentActivity?.length > 0 ? (
                                data.recentActivity.map((activity: any, index: number) => (
                                    <div key={index} className="flex gap-4 group">
                                        <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center flex-shrink-0 group-hover:bg-white group-hover:shadow-sm transition-all">
                                            <Activity className="w-5 h-5 text-slate-300 group-hover:text-primary" />
                                        </div>
                                        <div className="flex-1 pb-4 border-b border-slate-50">
                                            <p className="text-sm font-bold text-slate-800 leading-relaxed mb-1 capitalize">
                                                {activity.message}
                                            </p>
                                            <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                                <Clock className="w-3 h-3" />
                                                <span>{new Date(activity.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="h-[300px] flex flex-col items-center justify-center text-slate-300">
                                    <Activity className="w-12 h-12 mb-4 opacity-10" />
                                    <p className="text-xs font-black uppercase tracking-widest">No recent system activity</p>
                                </div>
                            )}
                        </div>
                    </Card>
                </div>

                {/* Direct Actions - Easy Navigation */}
                <div className="space-y-6">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-2">Primary Operations</h3>
                    <div className="grid grid-cols-1 gap-4">
                        <Link to="/students" className="p-6 rounded-3xl bg-white border border-slate-100 hover:border-primary hover:shadow-xl hover:shadow-blue-500/10 transition-all group flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl group-hover:scale-110 transition-transform">
                                    <Plus className="w-5 h-5" />
                                </div>
                                <div className="text-left">
                                    <p className="text-sm font-black text-slate-900">Add Student</p>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">New Registration</p>
                                </div>
                            </div>
                            <ArrowRight className="w-5 h-5 text-slate-200 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                        </Link>

                        <Link to="/attendance" className="p-6 rounded-3xl bg-white border border-slate-100 hover:border-emerald-500 hover:shadow-xl hover:shadow-emerald-500/10 transition-all group flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl group-hover:scale-110 transition-transform">
                                    <Activity className="w-5 h-5" />
                                </div>
                                <div className="text-left">
                                    <p className="text-sm font-black text-slate-900">Mark Attendance</p>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Daily Roll Call</p>
                                </div>
                            </div>
                            <ArrowRight className="w-5 h-5 text-slate-200 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" />
                        </Link>

                        <Link to="/timetable" className="p-6 rounded-3xl bg-white border border-slate-100 hover:border-amber-500 hover:shadow-xl hover:shadow-amber-500/10 transition-all group flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl group-hover:scale-110 transition-transform">
                                    <Clock className="w-5 h-5" />
                                </div>
                                <div className="text-left">
                                    <p className="text-sm font-black text-slate-900">View Schedule</p>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Academic Timing</p>
                                </div>
                            </div>
                            <ArrowRight className="w-5 h-5 text-slate-200 group-hover:text-amber-500 group-hover:translate-x-1 transition-all" />
                        </Link>
                    </div>

                    {/* Quick Financial Summary */}
                    <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-none p-8 text-white relative overflow-hidden group shadow-2xl shadow-slate-900/20">
                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity transform scale-150 rotate-12 pointer-events-none">
                            <DollarSign className="w-32 h-32" />
                        </div>
                        <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] mb-4">Financial Status</p>
                        <div className="space-y-6">
                            <div>
                                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Uncollected Fees</h4>
                                <p className="text-3xl font-black text-white">${(data?.financial?.pendingRevenue || 0).toLocaleString()}</p>
                            </div>
                            <Link to="/fees" className="block w-full py-4 bg-white/5 hover:bg-white text-white hover:text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-center border border-white/10 transition-all">
                                Manage Payments
                            </Link>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
