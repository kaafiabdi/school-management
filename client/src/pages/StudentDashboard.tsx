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
import AttendanceCalendar from '../components/AttendanceCalendar';

const StudentDashboard = () => {
    const { user }: any = useAuth();
    const [attendanceStats, setAttendanceStats] = useState<any>(null);
    const [upcomingLectures, setUpcomingLectures] = useState<any[]>([]);
    const [loadingLocal, setLoadingLocal] = useState(true);

    useEffect(() => {
        const fetchStudentData = async () => {
            try {
                // Fetch student specific data
                const statsRes = await api.get('/attendance/stats', {
                    params: { studentId: user?.id }
                });
                setAttendanceStats(statsRes.data);

                // Fetch real classes/schedule
                // Since we don't have a dedicated "today's schedule" endpoint for student, 
                // we will fetch the student's class and subjects
                if (user?.student?.class_id || user?.class_id) {
                    const classId = user?.student?.class_id || user?.class_id;
                    const classRes = await api.get(`/classes/${classId}`);

                    // Transform subjects into a "schedule" (mocking time but using real subjects)
                    // Constraint: We can't change backend, so we infer schedule from subjects.
                    const subjects = classRes.data.Subjects || [];
                    const schedule = subjects.map((sub: any, index: number) => ({
                        subject: sub.name,
                        time: `${8 + index}:00 AM`, // Placeholder time as we don't hold timetable data structure yet
                        room: `Class ${classRes.data.name}`,
                        teacher: 'Not Assigned' // Teacher assignment is in ClassSubject but fetch might need deep include
                    }));
                    setUpcomingLectures(schedule);
                }

                // Fetch Exam Results for Grade Calculation
                const resultsRes = await api.get(`/exam/results/student/${user?.id}`);
                const results = resultsRes.data || [];
                if (results.length > 0) {
                    // Simple average of marks percentage
                    const totalPercentage = results.reduce((acc: number, curr: any) => {
                        const max = curr.Exam?.total_marks || 100;
                        return acc + (curr.marks_obtained / max) * 100;
                    }, 0);
                    const avg = totalPercentage / results.length;

                    // Convert to Letter Grade
                    let grade = 'F';
                    if (avg >= 90) grade = 'A+';
                    else if (avg >= 80) grade = 'A';
                    else if (avg >= 70) grade = 'B';
                    else if (avg >= 60) grade = 'C';
                    else if (avg >= 50) grade = 'D';

                    setAttendanceStats((prev: any) => ({ ...prev, grade }));
                }

            } catch (error) {
                console.error("Failed to fetch student data", error);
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
            <div className="relative overflow-hidden bg-primary rounded-[2.5rem] p-10 text-white shadow-2xl shadow-blue-900/20">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20 blur-3xl"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-400/10 rounded-full -ml-10 -mb-10 blur-2xl"></div>

                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                    <div className="flex items-center gap-6">
                        <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center border border-white/20 shadow-inner">
                            <GraduationCap className="w-10 h-10 text-white" />
                        </div>
                        <div>
                            <p className="text-blue-100 font-black uppercase text-xs tracking-[0.2em] mb-2">Student Portal</p>
                            <h1 className="text-4xl font-black tracking-tight">Welcome, <span className="opacity-80">{user?.name}</span></h1>
                            <p className="text-blue-100/60 mt-2 font-medium">Keep track of your academic progress and attendance.</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Statistics Cards */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <Card className="p-6 border-none shadow-blue-900/5 group" noPadding>
                            <div className="flex items-center gap-4">
                                <div className="p-3 rounded-2xl bg-blue-50 text-primary group-hover:scale-110 transition-transform">
                                    <UserCheck className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Attendance</p>
                                    <p className="text-2xl font-black text-slate-900">{attendanceStats?.percentage?.toFixed(1) || '0.0'}%</p>
                                </div>
                            </div>
                        </Card>
                        <Card className="p-6 border-none shadow-blue-900/5 group" noPadding>
                            <div className="flex items-center gap-4">
                                <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-600 group-hover:scale-110 transition-transform">
                                    <BookOpen className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Courses</p>
                                    <p className="text-2xl font-black text-slate-900">{upcomingLectures.length}</p>
                                </div>
                            </div>
                        </Card>
                        <Card className="p-6 border-none shadow-blue-900/5 group" noPadding>
                            <div className="flex items-center gap-4">
                                <div className="p-3 rounded-2xl bg-amber-50 text-amber-600 group-hover:scale-110 transition-transform">
                                    <TrendingUp className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Grade</p>
                                    <p className="text-2xl font-black text-slate-900">{attendanceStats?.grade || '-'}</p>
                                </div>
                            </div>
                        </Card>
                    </div>

                    {/* Attendance Heatmap */}
                    <Card title="Attendance Overview" description="Your monthly presence across all subjects" className="border-none shadow-blue-900/5">
                        <div className="p-2">
                            <AttendanceCalendar classId={user?.student?.class_id?.toString() || user?.class_id?.toString() || ''} />
                        </div>
                    </Card>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-8">
                    <Card title="Subjects List" className="border-none shadow-blue-900/5">
                        <div className="space-y-6">
                            {upcomingLectures.length > 0 ? upcomingLectures.map((lecture, i) => (
                                <div key={i} className="flex gap-4 group cursor-pointer">
                                    <div className="flex flex-col items-center">
                                        <div className="w-2 h-2 rounded-full bg-blue-200 group-hover:bg-primary transition-colors"></div>
                                        <div className="w-0.5 h-full bg-slate-50 my-1"></div>
                                    </div>
                                    <div className="pb-4">
                                        <h4 className="font-bold text-slate-800 line-clamp-1">{lecture.subject}</h4>
                                        <p className="text-xs text-slate-400 font-medium">{lecture.room}</p>
                                    </div>
                                </div>
                            )) : (
                                <p className="text-slate-400 text-sm">No subjects assigned.</p>
                            )}
                        </div>
                    </Card>

                    <Card title="Quick Reports" className="border-none shadow-blue-900/5 bg-slate-900 text-white">
                        <p className="text-xs font-bold text-blue-300 uppercase tracking-widest mb-6">Generated Files</p>
                        <div className="space-y-3">
                            <button className="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 transition-all text-left group">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400">
                                        <FileText className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold">Monthly Statement</p>
                                        <p className="text-[10px] uppercase font-black text-white/40">October 2023</p>
                                    </div>
                                </div>
                                <Clock className="w-4 h-4 text-white/20 group-hover:text-blue-400 transition-colors" />
                            </button>
                        </div>
                    </Card>

                    <div className="bg-gradient-to-br from-primary to-blue-800 p-8 rounded-[2rem] text-white shadow-xl relative overflow-hidden group hover:scale-[1.02] transition-transform cursor-pointer">
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
                        <Bell className="w-8 h-8 text-blue-200 mb-6" />
                        <h3 className="text-xl font-black tracking-tight leading-tight">No upcoming exams flagged for this week.</h3>
                        <p className="mt-4 text-sm text-blue-100/60 font-medium">Keep up the good work!</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;
