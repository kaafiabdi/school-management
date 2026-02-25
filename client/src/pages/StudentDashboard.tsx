import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Card from '../components/Card';
import {
    GraduationCap,
    BookOpen,
    Clock,
    FileText,
    UserCheck,
    Bell,
    TrendingUp
} from 'lucide-react';
import { LogOut } from 'lucide-react';
import Button from '../components/Button';
import { getImageUrl } from '../utils/getImageUrl';
// Body redesigned: keep header/navigation unchanged

const StudentDashboard = () => {
    const { user, logout }: any = useAuth();
    const [attendanceStats, setAttendanceStats] = useState<any>(null);
    const [upcomingLectures, setUpcomingLectures] = useState<any[]>([]);
    const [latestExamAvg, setLatestExamAvg] = useState<number | null>(null);
    const [pendingFees, setPendingFees] = useState<number | null>(null);
    const [totalSubjects, setTotalSubjects] = useState<number>(0);
    const [recentResults, setRecentResults] = useState<any[]>([]);
    const [notifications, setNotifications] = useState<any[]>([]);
    const [loadingLocal, setLoadingLocal] = useState(true);

    useEffect(() => {
        const fetchStudentData = async () => {
            try {
                const res = await api.get('/dashboard/student/me');
                const data = res.data;

                // attendanceStats comes as array of { status, count }
                const attendanceArray = data.attendanceStats || [];
                const total = attendanceArray.reduce((s: number, it: any) => s + Number(it.count || 0), 0);
                const present = attendanceArray.find((s: any) => s.status === 'present')?.count || 0;
                const percentage = total > 0 ? (Number(present) / total) * 100 : 0;
                setAttendanceStats({ percentage, raw: attendanceArray });

                // recent results
                const results = data.recentResults || [];
                if (results.length > 0) {
                    const totalPercentage = results.reduce((acc: number, curr: any) => {
                        const max = curr.exam?.total_marks || curr.Exam?.total_marks || 100;
                        const marks = (curr.marks_obtained ?? curr.marks) || 0;
                        return acc + (Number(marks) / Number(max)) * 100;
                    }, 0);
                    const avg = totalPercentage / results.length;
                    let grade = 'F';
                    if (avg >= 90) grade = 'A+';
                    else if (avg >= 80) grade = 'A';
                    else if (avg >= 70) grade = 'B';
                    else if (avg >= 60) grade = 'C';
                    else if (avg >= 50) grade = 'D';
                    setAttendanceStats((prev: any) => ({ ...prev, grade }));
                    setLatestExamAvg(Number(avg.toFixed(1)));
                    setRecentResults(results.slice(0, 5));
                } else {
                    setLatestExamAvg(null);
                    setRecentResults([]);
                }

                // Fetch class details for subjects/timetable if available
                const classId = data.student?.class?.id || user?.student?.class_id || user?.class_id;
                if (classId) {
                    const classRes = await api.get(`/classes/${classId}`);
                    const subjects = (classRes.data.subjects || classRes.data.Subjects) || [];
                    const schedule = subjects.map((sub: any, index: number) => ({
                        subject: sub.name,
                        time: `${8 + index}:00 AM`,
                        room: `Class ${classRes.data.name}`,
                        teacher: (sub.teacher?.user?.name) || (sub.Teacher?.user?.name) || 'Not Assigned'
                    }));
                    setUpcomingLectures(schedule);
                    setTotalSubjects(subjects.length || 0);
                    // Keep a simple today's timetable: first 4 items
                    setUpcomingLectures(schedule);
                    setNotifications(data.notifications || data.recentNotifications || []);
                }

                // Fees information (best-effort, backend may differ)
                const pending = data.pendingFees || data.pending_fee_balance || data.fee_balance || data.due_amount || data.student?.pending_fees || 0;
                setPendingFees(Number(pending) || 0);

            } catch (error) {
                console.error('Failed to fetch student data', error);
            } finally {
                setLoadingLocal(false);
            }
        };

        if (user) fetchStudentData();
    }, [user]);

    if (loadingLocal) {
        return (
            <div className="h-full flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-10">
            {/* Header Section */}
            <div className="relative overflow-hidden bg-emerald-600 rounded-[2.5rem] p-10 text-white shadow-2xl shadow-emerald-900/20">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20 blur-3xl"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-400/10 rounded-full -ml-10 -mb-10 blur-2xl"></div>

                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                                <div className="flex items-center gap-6">
                                    <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-3xl flex items-center justify-center border border-white/10 shadow-inner overflow-hidden">
                                        { (user?.image || user?.profile_picture || user?.student?.profile_picture) ? (
                                            <img
                                                src={getImageUrl(user?.image || user?.profile_picture || user?.student?.profile_picture)}
                                                alt="Profile"
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <GraduationCap className="w-10 h-10 text-white" />
                                        ) }
                                    </div>
                        <div>
                            <p className="text-emerald-100 font-black uppercase text-xs tracking-[0.2em] mb-2">Student Portal</p>
                            <h1 className="text-4xl font-black tracking-tight">Welcome, <span className="opacity-90">{user?.name}</span></h1>
                            <p className="text-emerald-100/70 mt-2 font-medium">Your personal academic dashboard</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="sm" onClick={() => logout()}>
                            <LogOut className="w-4 h-4 mr-2" />
                            Logout
                        </Button>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                {/* Top summary cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    <Card noPadding className="p-4 rounded-xl shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="p-3 rounded-lg bg-white/5">
                                <UserCheck className="w-5 h-5 text-slate-800" />
                            </div>
                            <div>
                                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Attendance</p>
                                <p className="text-lg font-bold text-slate-900">{attendanceStats?.percentage ? `${attendanceStats.percentage.toFixed(1)}%` : '—'}</p>
                            </div>
                        </div>
                    </Card>

                    <Card noPadding className="p-4 rounded-xl shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="p-3 rounded-lg bg-white/5">
                                <TrendingUp className="w-5 h-5 text-slate-800" />
                            </div>
                            <div>
                                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Latest Exam Avg</p>
                                <p className="text-lg font-bold text-slate-900">{latestExamAvg !== null ? `${latestExamAvg}%` : '—'}</p>
                            </div>
                        </div>
                    </Card>

                    <Card noPadding className="p-4 rounded-xl shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="p-3 rounded-lg bg-white/5">
                                <FileText className="w-5 h-5 text-slate-800" />
                            </div>
                            <div>
                                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Pending Fees</p>
                                <p className={`text-lg font-bold ${pendingFees && pendingFees > 0 ? 'text-amber-600' : 'text-slate-900'}`}>₹{pendingFees !== null ? pendingFees.toFixed(2) : '—'}</p>
                            </div>
                        </div>
                    </Card>

                    <Card noPadding className="p-4 rounded-xl shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="p-3 rounded-lg bg-white/5">
                                <BookOpen className="w-5 h-5 text-slate-800" />
                            </div>
                            <div>
                                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Subjects</p>
                                <p className="text-lg font-bold text-slate-900">{totalSubjects}</p>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Lower section: recent results, today's timetable, notifications */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <Card title="Recent Exam Results" className="rounded-xl shadow-sm">
                        <div className="space-y-3">
                            {recentResults.length > 0 ? recentResults.map((r, i) => (
                                <div key={i} className="flex justify-between items-start">
                                    <div>
                                        <p className="font-semibold text-slate-800 line-clamp-1">{r.exam?.title || r.Exam?.title || r.title || 'Exam'}</p>
                                        <p className="text-xs text-slate-400">{r.subject?.name || r.Subject?.name || r.subject || ''}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-slate-900">{(r.marks_obtained ?? r.marks) || '-'} / {(r.exam?.total_marks || r.Exam?.total_marks) || '-'}</p>
                                        <p className="text-xs text-slate-400">{Math.round(((r.marks_obtained ?? r.marks) || 0) / ((r.exam?.total_marks || r.Exam?.total_marks) || 100) * 100)}%</p>
                                    </div>
                                </div>
                            )) : (
                                <p className="text-slate-400">No recent results.</p>
                            )}
                        </div>
                    </Card>

                    <Card title="Today's Timetable" className="rounded-xl shadow-sm">
                        <div className="space-y-3">
                            {upcomingLectures && upcomingLectures.length > 0 ? upcomingLectures.slice(0,4).map((t, i) => (
                                <div key={i} className="flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold text-slate-800">{t.subject}</p>
                                        <p className="text-xs text-slate-400">{t.teacher}</p>
                                    </div>
                                    <div className="text-sm font-medium text-slate-600">{t.time}</div>
                                </div>
                            )) : (
                                <p className="text-slate-400">No classes today.</p>
                            )}
                        </div>
                    </Card>

                    <Card title="Notifications" className="rounded-xl shadow-sm">
                        <div className="space-y-3">
                            {notifications && notifications.length > 0 ? notifications.slice(0,5).map((n: any, i: number) => (
                                <div key={i} className="flex items-start gap-3">
                                    <div className="w-2 h-2 rounded-full mt-2 bg-primary" />
                                    <div>
                                        <p className="text-sm font-medium text-slate-800">{n.title || n.message || 'Notification'}</p>
                                        {n.date && <p className="text-xs text-slate-400">{new Date(n.date).toLocaleDateString()}</p>}
                                    </div>
                                </div>
                            )) : (
                                <p className="text-slate-400">No notifications.</p>
                            )}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;
