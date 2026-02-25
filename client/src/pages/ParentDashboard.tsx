import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import { Users, GraduationCap, TrendingUp, Calendar, User, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { getImageUrl } from '../utils/getImageUrl';
import AttendanceCalendar from '../components/AttendanceStats'; // Reusing stats component if possible or create new

const ParentDashboard = () => {
    const { user } = useAuth();
    const [childrenData, setChildrenData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchChildrenData = async () => {
            // user.Children should be populated from auth/me
            const children = user?.Children || user?.children || [];

            if (children.length === 0) {
                setLoading(false);
                return;
            }

            try {
                const detailedChildren = await Promise.all(children.map(async (child: any) => {
                    // Fetch attendance stats for each child
                    const attRes = await api.get('/attendance/stats', {
                        params: { studentId: child.id }
                    });

                    // Fetch class details if not present (optional, but good for display)
                    let className = 'Not Assigned';
                    if (child.class_id) {
                        try {
                            const classRes = await api.get(`/classes/${child.class_id}`);
                            className = classRes.data.name;
                        } catch (e) {
                            console.error("Failed to fetch class for child", child.id);
                        }
                    }

                    return {
                        ...child,
                        className,
                        attendancePercentage: attRes.data?.percentage || 0
                    };
                }));

                setChildrenData(detailedChildren);
            } catch (error) {
                console.error("Error fetching children details", error);
            } finally {
                setLoading(false);
            }
        };

        if (user) fetchChildrenData();
    }, [user]);

    if (loading) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-8">
            <div className="relative overflow-hidden bg-gradient-to-r from-indigo-900 to-blue-800 rounded-[2.5rem] p-10 text-white shadow-2xl shadow-indigo-900/20">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20 blur-3xl"></div>
                <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                            <Users className="w-6 h-6 text-white" />
                        </div>
                        <p className="text-indigo-100 font-bold uppercase text-xs tracking-widest">Parent Portal</p>
                    </div>
                    <h1 className="text-4xl font-black tracking-tight">Welcome, <span className="opacity-90">{user?.name}</span></h1>
                    <p className="text-indigo-100/80 mt-2 font-medium">Monitor your children's progress and stay updated.</p>
                </div>
            </div>

            {childrenData.length > 0 ? (
                <div className="grid grid-cols-1 gap-8">
                    <h2 className="text-2xl font-bold text-slate-800">My Children</h2>
                    {childrenData.map((child) => (
                        <Card key={child.id} className="overflow-hidden border-none shadow-sm hover:shadow-md transition-all">
                            <div className="p-6 border-b border-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-2xl border-4 border-white shadow-sm">
                                        {child.profile_picture ? (
                                            <img src={getImageUrl(child.profile_picture)} alt={child.name} className="w-full h-full rounded-full object-cover" />
                                        ) : (
                                            child.name?.charAt(0).toUpperCase() || 'C'
                                        )}
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-900">{child.name}</h3>
                                        <p className="text-slate-500 font-medium">Class: <span className="text-primary">{child.className}</span></p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg font-bold text-sm hover:bg-blue-100 transition-colors">
                                        View Full Report
                                    </button>
                                </div>
                            </div>
                            <div className="p-6 bg-slate-50/30 grid grid-cols-1 sm:grid-cols-3 gap-6">
                                <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="p-2 bg-green-50 text-green-600 rounded-lg">
                                            <Calendar className="w-4 h-4" />
                                        </div>
                                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Attendance</span>
                                    </div>
                                    <p className="text-2xl font-black text-slate-900">{child.attendancePercentage.toFixed(1)}%</p>
                                </div>
                                <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                                            <TrendingUp className="w-4 h-4" />
                                        </div>
                                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Performance</span>
                                    </div>
                                    <p className="text-2xl font-black text-slate-900">Good</p>
                                </div>
                                <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="p-2 bg-orange-50 text-orange-600 rounded-lg">
                                            <GraduationCap className="w-4 h-4" />
                                        </div>
                                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Roll No</span>
                                    </div>
                                    <p className="text-2xl font-black text-slate-900">#{child.id}</p>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm">
                    <User className="w-16 h-16 mx-auto text-slate-300 mb-4" />
                    <h3 className="text-xl font-bold text-slate-900">No Students Linked</h3>
                    <p className="text-slate-500 mt-2">There are no students linked to your parent account.</p>
                </div>
            )}
        </div>
    );
};

export default ParentDashboard;
