import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
    Clock,
    User as UserIcon,
    MapPin,
    Calendar as CalendarIcon,
    Search,
    ChevronLeft,
    ChevronRight,
    ArrowRight,
    Users,
    Plus,
    Edit2,
    Trash2,
    CalendarCheck,
    Download,
    Award
} from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';
import TimetableForm from '../components/TimetableForm';
import { Link } from 'react-router-dom';

interface TimetableItem {
    id: number;
    day_of_week: string;
    start_time: string;
    end_time: string;
    Subject: { name: string, code: string };
    Teacher?: { id: number, user?: { name: string }, User?: { name: string } };
    Class?: { name: string, id: number };
    room_number?: string;
    class_id?: number;
    subject_id?: number;
    teacher_id?: number;
}

const Timetable = () => {
    const { user }: any = useAuth();
    const [timetable, setTimetable] = useState<TimetableItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeDay, setActiveDay] = useState('Monday');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<TimetableItem | null>(null);

    // Dropdowns for Form
    const [classes, setClasses] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [teachers, setTeachers] = useState([]);

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    const [stats, setStats] = useState<any>(null);
    const [showStats, setShowStats] = useState(false);
    const [exams, setExams] = useState<any[]>([]);

    const fetchTimetable = async () => {
        try {
            setLoading(true);
            let response;
            if (user?.role === 'student' && user?.student?.class_id) {
                response = await api.get(`/timetable/class/${user.student.class_id}`);
            } else if (user?.role === 'teacher' && user?.teacher?.id) {
                response = await api.get(`/timetable/teacher/${user.teacher.id}`);
            } else {
                response = await api.get('/timetable');
            }
            setTimetable(response.data || []);
        } catch (error) {
            console.error('Failed to fetch timetable', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchDropdowns = async () => {
        if (user?.role !== 'admin') return;
        try {
            const [clsRes, subRes, tchRes] = await Promise.all([
                api.get('/classes'),
                api.get('/subjects'),
                api.get('/teachers')
            ]);
            setClasses(clsRes.data || []);
            setSubjects(subRes.data.subjects || []);
            setTeachers(tchRes.data.teachers || []);
        } catch (error) {
            console.error("Failed to fetch dropdowns", error);
        }
    };

    const fetchExams = async () => {
        try {
            let classId = user?.student?.class_id;
            if (!classId && user?.role === 'admin' && classes.length > 0) {
                // For admin, maybe fetch for a selected class? 
                // Currently just fetching for the first one for demonstration
                classId = (classes[0] as any).id;
            }
            if (classId) {
                const res = await api.get(`/exams/class/${classId}`);
                setExams(res.data || []);
            }
        } catch (error) {
            console.error("Failed to fetch exams", error);
        }
    };

    const fetchStats = async () => {
        try {
            const [workloadRes, occupancyRes] = await Promise.all([
                api.get('/timetable/stats/workload'),
                api.get('/timetable/stats/occupancy')
            ]);
            setStats({
                workload: workloadRes.data,
                occupancy: occupancyRes.data
            });
            setShowStats(true);
        } catch (error) {
            console.error("Failed to fetch stats", error);
        }
    };

    const handleExport = () => {
        window.print();
    };

    const [fees, setFees] = useState<any[]>([]);
    const fetchFees = async () => {
        if (user?.role !== 'student' || !user?.student?.id) return;
        try {
            const res = await api.get(`/finance/fees/student/${user.student.id}`);
            const overdue = (res.data || []).filter((f: any) => f.status === 'overdue' || f.status === 'pending');
            setFees(overdue);
        } catch (error) {
            console.error("Failed to fetch fees", error);
        }
    };

    useEffect(() => {
        fetchTimetable();
        fetchDropdowns();
        fetchExams();
        fetchFees();

        // Simple polling for "real-time" updates (every 30 seconds)
        const interval = setInterval(fetchTimetable, 30000);
        return () => clearInterval(interval);
    }, [user, classes]);

    const handleDelete = async (id: number) => {
        if (!window.confirm("Are you sure you want to delete this session?")) return;
        try {
            await api.delete(`/timetable/${id}`);
            fetchTimetable();
        } catch (error) {
            alert("Failed to delete entry");
        }
    };

    const daySchedule = timetable
        .filter(item => item.day_of_week === activeDay)
        .sort((a, b) => a.start_time.localeCompare(b.start_time));

    const nextDay = () => {
        const currentIndex = days.indexOf(activeDay);
        setActiveDay(days[(currentIndex + 1) % days.length]);
    };

    const prevDay = () => {
        const currentIndex = days.indexOf(activeDay);
        setActiveDay(days[(currentIndex - 1 + days.length) % days.length]);
    };

    return (
        <div className="space-y-8 pb-10 fade-in">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div>
                    <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-1 block">Institutional Schedule</span>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Academic Ledger</h1>
                    <p className="text-slate-500 font-medium mt-1">Real-time period allocation and venue management</p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                    {user?.role === 'admin' && (
                        <Button
                            onClick={() => { setEditingItem(null); setIsFormOpen(true); }}
                            className="saas-button-primary shadow-lg shadow-blue-500/20 px-6"
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Add Session
                        </Button>
                    )}

                    <div className="flex items-center gap-4 bg-white p-2 rounded-2xl shadow-sm border border-slate-100">
                        <button onClick={prevDay} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-primary transition-colors font-sans">
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <div className="flex bg-slate-100/50 p-1.5 rounded-xl border border-slate-100 overflow-x-auto max-w-[200px] sm:max-w-none no-scrollbar">
                            {days.slice(0, 6).map((day) => (
                                <button
                                    key={day}
                                    onClick={() => setActiveDay(day)}
                                    className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all duration-300 whitespace-nowrap ${activeDay === day
                                        ? 'bg-white shadow-md shadow-blue-500/5 text-primary'
                                        : 'text-slate-400 hover:text-slate-600'
                                        }`}
                                >
                                    {day.substring(0, 3)}
                                </button>
                            ))}
                        </div>
                        <button onClick={nextDay} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-primary transition-colors font-sans">
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Side Stats */}
                <div className="lg:col-span-3 space-y-6">
                    <Card className="p-8 border-none shadow-xl shadow-blue-900/10 bg-slate-900 text-white relative overflow-hidden group" noPadding>
                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity -mr-6 -mt-6 transform rotate-12">
                            <Clock className="w-32 h-32" />
                        </div>
                        <CalendarIcon className="w-8 h-8 text-blue-400 mb-6" />
                        <h3 className="text-3xl font-black tracking-tight">{activeDay}</h3>
                        <p className="text-sm text-slate-400 font-medium mt-2 leading-relaxed">
                            {daySchedule.length > 0
                                ? `Sequential load: ${daySchedule.length} active sessions today.`
                                : "No active sessions registered for this cycle."
                            }
                        </p>

                        <div className="mt-8 space-y-4 pt-8 border-t border-white/5">
                            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
                                <span>Cycle Start</span>
                                <span className="text-blue-400 font-black">08:00 AM</span>
                            </div>
                            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
                                <span>Cycle End</span>
                                <span className="text-blue-400 font-black">04:30 PM</span>
                            </div>
                        </div>

                        <button
                            onClick={handleExport}
                            className="w-full mt-8 py-3 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2"
                        >
                            <Download className="w-3.5 h-3.5" />
                            Export Cycle
                        </button>
                    </Card>

                    {fees.length > 0 && (
                        <Card className="p-6 border-none shadow-sm bg-rose-50 border-l-4 border-l-rose-600">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="p-1.5 bg-rose-100 rounded-lg text-rose-600">
                                    <MapPin className="w-3 h-3" /> {/* Using MapPin as a placeholder icon or I can import AlertCircle */}
                                </div>
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-rose-900">Financial Alert</h4>
                            </div>
                            <p className="text-[10px] text-rose-600 font-bold mb-3 tracking-tight">You have {fees.length} outstanding academic dues.</p>
                            <Link to="/finance" className="text-[9px] font-black uppercase tracking-widest text-rose-700 hover:underline">Settle Balance →</Link>
                        </Card>
                    )}

                    {exams.length > 0 && (
                        <Card className="p-6 border-none shadow-sm bg-white border-l-4 border-l-rose-500">
                            <div className="flex items-center gap-2 mb-4">
                                <Award className="w-4 h-4 text-rose-500" />
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Upcoming Exams</h4>
                            </div>
                            <div className="space-y-3">
                                {exams.slice(0, 3).map((exam: any) => (
                                    <div key={exam.id} className="group">
                                        <p className="text-xs font-black text-slate-900 group-hover:text-rose-500 transition-colors">{exam.name}</p>
                                        <p className="text-[9px] text-slate-400 font-bold uppercase">{exam.date}</p>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    )}

                    <Card className="p-6 border-none shadow-sm flex items-center gap-4 bg-white hover:bg-slate-50 transition-colors border-l-4 border-l-primary">
                        <div className="p-3 bg-blue-50 text-primary rounded-2xl">
                            <MapPin className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Global Venue</p>
                            <p className="text-sm font-black text-slate-900">Academic Block Delta-4</p>
                        </div>
                    </Card>

                    {user?.role === 'admin' && (
                        <Card className="p-6 border-none shadow-sm bg-gradient-to-br from-indigo-500 to-blue-600 text-white">
                            <h4 className="text-sm font-black uppercase tracking-widest mb-2">Admin Control</h4>
                            <p className="text-xs opacity-80 font-medium leading-relaxed mb-4">
                                {showStats ? "Viewing real-time resource analytics." : "You are in management mode. Click below for analytics."}
                            </p>
                            <div className="flex flex-col gap-2">
                                <button
                                    onClick={fetchStats}
                                    className="w-full py-2 bg-white/10 hover:bg-white/20 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all"
                                >
                                    {showStats ? "Refresh Analytics" : "View Workload & Occupancy"}
                                </button>
                                {showStats && stats && (
                                    <div className="mt-4 pt-4 border-t border-white/10 space-y-4">
                                        <div>
                                            <p className="text-[8px] font-black uppercase tracking-[0.2em] text-blue-200 mb-1">Teacher Load</p>
                                            <div className="space-y-1">
                                                {stats.workload.slice(0, 3).map((w: any) => (
                                                    <div key={w.teacher_id} className="flex justify-between text-[10px]">
                                                        <span className="truncate max-w-[80px]">{w.teacher_name}</span>
                                                        <span className="font-black">{w.session_count} hrs/wk</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-[8px] font-black uppercase tracking-[0.2em] text-blue-200 mb-1">Room Impact</p>
                                            <div className="space-y-1">
                                                {stats.occupancy.slice(0, 3).map((o: any) => (
                                                    <div key={o.room_number} className="flex justify-between text-[10px]">
                                                        <span>Room {o.room_number}</span>
                                                        <span className="font-black">{o.session_count} sessions</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </Card>
                    )}
                </div>

                {/* Grid List */}
                <div className="lg:col-span-9">
                    {loading ? (
                        <div className="h-64 flex flex-col items-center justify-center">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mb-4"></div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest animate-pulse">Syncing Schedule...</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="flex items-center justify-between px-2">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <Clock className="w-3.5 h-3.5" />
                                    Chronological Flow
                                </p>
                            </div>

                            {daySchedule.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {daySchedule.map((item, index) => (
                                        <Card key={item.id} className="p-8 border-none shadow-sm group hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-1 transition-all duration-300 isolate overflow-hidden relative" noPadding>
                                            <div className="absolute top-0 right-0 px-6 py-4 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity -mr-2 -mt-2 transform scale-150 pointer-events-none text-slate-900 font-black">
                                                {index + 1}
                                            </div>

                                            <div className="flex flex-col h-full">
                                                <div className="flex items-center justify-between mb-6">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                                                        <span className="text-[10px] font-black text-primary uppercase tracking-widest">Active Session</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        {user?.role === 'admin' && (
                                                            <div className="flex items-center gap-1 mr-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                <button
                                                                    onClick={() => { setEditingItem(item); setIsFormOpen(true); }}
                                                                    className="p-1.5 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all"
                                                                >
                                                                    <Edit2 className="w-3.5 h-3.5" />
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDelete(item.id)}
                                                                    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                                                >
                                                                    <Trash2 className="w-3.5 h-3.5" />
                                                                </button>
                                                            </div>
                                                        )}
                                                        <div className="bg-slate-100 px-3 py-1 rounded-xl flex items-center gap-2 border border-slate-200/50">
                                                            <Search className="w-3 h-3 text-slate-400" />
                                                            <span className="text-[11px] font-black text-slate-700 tracking-tighter uppercase">{item.room_number || 'TBA'}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <h4 className="text-2xl font-black text-slate-900 tracking-tight mb-2 group-hover:text-primary transition-colors">{item.Subject?.name}</h4>

                                                <div className="flex flex-wrap items-center gap-4 mt-2 mb-8">
                                                    <div className="flex items-center gap-2 text-slate-400">
                                                        {user?.role === 'student' || user?.role === 'admin' ? (
                                                            <>
                                                                <UserIcon className="w-4 h-4 text-primary bg-blue-50 rounded p-0.5" />
                                                                <span className="text-[10px] font-bold uppercase tracking-widest leading-none truncate max-w-[120px]">{item.Teacher?.user?.name || item.Teacher?.User?.name || "No Instructor"}</span>
                                                            </>
                                                        ) : null}
                                                        {(user?.role === 'teacher' || user?.role === 'admin') && (
                                                            <div className="flex items-center gap-2">
                                                                <Users className="w-4 h-4 text-primary bg-blue-50 rounded p-0.5 ml-2" />
                                                                <span className="text-[10px] font-bold uppercase tracking-widest leading-none truncate max-w-[120px]">Unit: {item.Class?.name}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="mt-auto flex flex-col gap-4">
                                                    {(user?.role === 'teacher' || user?.role === 'admin') && (
                                                        <Link
                                                            to={`/attendance?classId=${item.Class?.id}&subjectId=${item.subject_id}`}
                                                            className="flex items-center justify-center gap-2 w-full py-2.5 bg-blue-50 hover:bg-blue-100 text-primary rounded-xl text-[9px] font-black uppercase tracking-[0.15em] transition-all group/btn"
                                                        >
                                                            <CalendarCheck className="w-4 h-4" />
                                                            Mark Attendance
                                                            <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
                                                        </Link>
                                                    )}

                                                    <div className="bg-slate-50 -mx-8 -mb-8 p-6 border-t border-slate-100 flex items-center justify-between">
                                                        <div className="flex flex-col">
                                                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Commence</span>
                                                            <span className="text-sm font-black text-slate-900">{item.start_time.substring(0, 5)}</span>
                                                        </div>
                                                        <ArrowRight className="w-4 h-4 text-slate-200 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                                                        <div className="flex flex-col items-end">
                                                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Conclude</span>
                                                            <span className="text-sm font-black text-slate-900">{item.end_time.substring(0, 5)}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </Card>
                                    ))}
                                </div>
                            ) : (
                                <Card className="p-24 text-center border-none shadow-sm bg-slate-50/50 flex flex-col items-center">
                                    <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-lg shadow-slate-200/50 mb-6">
                                        <Clock className="w-10 h-10 text-slate-200" />
                                    </div>
                                    <h3 className="text-xl font-black text-slate-900 tracking-tight uppercase">Operational Gap</h3>
                                    <p className="text-sm text-slate-400 font-medium mt-2">No pedagogical activities scheduled for this timestamp.</p>
                                    <Button className="mt-8 bg-white border-slate-200 text-slate-600 font-black uppercase tracking-widest text-[10px] py-3 px-8 rounded-xl hover:bg-slate-50" onClick={nextDay}>
                                        Check Next Cycle
                                    </Button>
                                </Card>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Timetable Management Form */}
            <TimetableForm
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                onSuccess={fetchTimetable}
                initialData={editingItem}
                classes={classes}
                subjects={subjects}
                teachers={teachers}
            />
        </div>
    );
};

export default Timetable;
