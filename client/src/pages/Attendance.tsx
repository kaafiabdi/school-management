import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Calendar, Check, X, Clock, Save, UserCheck, Users, Search, Heart, FileDown } from 'lucide-react';
import api from '../services/api';
import Button from '../components/Button';
import Card from '../components/Card';
import AttendanceStats from '../components/AttendanceStats';
import AttendanceCalendar from '../components/AttendanceCalendar';
import { useLocation } from 'react-router-dom';

const Attendance = () => {
    const location = useLocation();
    const { user }: any = useAuth();
    const [viewMode, setViewMode] = useState<'mark' | 'calendar' | 'stats'>('mark');
    const [classes, setClasses] = useState<any[]>([]);
    const [subjects, setSubjects] = useState<any[]>([]);
    const [selectedClassId, setSelectedClassId] = useState('');
    const [selectedSubjectId, setSelectedSubjectId] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [students, setStudents] = useState<any[]>([]);
    const [attendanceData, setAttendanceData] = useState<Record<number, string>>({});
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [stats, setStats] = useState<any>(null);
    const [statsLoading, setStatsLoading] = useState(false);
    const [studentRecords, setStudentRecords] = useState<any[]>([]);
    const [studentLoading, setStudentLoading] = useState(false);

    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const classId = queryParams.get('classId');
        const subjectId = queryParams.get('subjectId');

        if (classId) setSelectedClassId(classId);
        if (subjectId) setSelectedSubjectId(subjectId);
    }, [location]);

    useEffect(() => {
        const fetchClasses = async () => {
            try {
                const response = await api.get('/classes');
                setClasses(response.data || []);
            } catch (error) {
                console.error("Failed to fetch classes", error);
            }
        };
        fetchClasses();
    }, []);

    useEffect(() => {
        if (selectedClassId) {
            // Fetch subjects for the class
            const fetchSubjects = async () => {
                try {
                    const response = await api.get(`/subjects/class/${selectedClassId}`);
                    setSubjects(response.data || []);
                } catch (error) {
                    console.error("Failed to fetch subjects", error);
                }
            };
            fetchSubjects();
        } else {
            setSubjects([]);
        }
    }, [selectedClassId]);

    const fetchAttendance = async () => {
        if (!selectedClassId || !date) return;

        try {
            setLoading(true);

            // 1. Fetch Students
            const studentsRes = await api.get('/students', { params: { class_id: selectedClassId, limit: 100 } });
            const classStudents = studentsRes.data.students || [];
            setStudents(classStudents);

            // 2. Fetch existing attendance
            const params: any = { classId: selectedClassId, date };
            if (selectedSubjectId) params.subjectId = selectedSubjectId;

            const attendanceRes = await api.get('/attendance', { params });
            const existingAttendance = attendanceRes.data || [];

            // 3. Merge data
            const initialAttendance: Record<number, string> = {};

            classStudents.forEach((student: any) => {
                const record = existingAttendance.find((r: any) => r.student_id === student.id);
                initialAttendance[student.id] = record ? record.status : 'present';
            });

            setAttendanceData(initialAttendance);

        } catch (error) {
            console.error("Failed to fetch data", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        if (!selectedClassId) return;
        setStatsLoading(true);
        try {
            const [year, month] = date.split('-');
            const response = await api.get('/attendance/stats', {
                params: { classId: selectedClassId, month, year }
            });
            setStats(response.data);
        } catch (error) {
            console.error("Failed to fetch stats", error);
        } finally {
            setStatsLoading(false);
        }
    };

    useEffect(() => {
        if (viewMode === 'mark' && selectedClassId) {
            fetchAttendance();
        } else if (viewMode === 'stats' && selectedClassId) {
            fetchStats();
        }
    }, [selectedClassId, date, selectedSubjectId, viewMode]);

    // Student-only: fetch personal attendance
    useEffect(() => {
        const fetchStudentRecords = async () => {
            if (user?.role !== 'student') return;
            const sid = user.student?.id || user.id;
            if (!sid) return;
            try {
                setStudentLoading(true);
                const res = await api.get(`/attendance/student/${sid}`);
                setStudentRecords(res.data || []);
                // compute quick stats
                const totals: any = { present: 0, absent: 0, late: 0, excused: 0, sick: 0 };
                (res.data || []).forEach((r: any) => { totals[r.status] = (totals[r.status] || 0) + 1; });
                const total = Object.values(totals).reduce((a: number, b: any) => a + Number(b || 0), 0) || 1;
                const percentage = ((totals.present + (totals.late || 0)) / total) * 100;
                setStats({ ...totals, total, percentage });
            } catch (err) {
                console.error('Failed to fetch student attendance', err);
            } finally {
                setStudentLoading(false);
            }
        };
        fetchStudentRecords();
    }, [user]);

    const handleStatusChange = (studentId: number, status: string) => {
        setAttendanceData(prev => ({
            ...prev,
            [studentId]: status
        }));
    };

    const handleBulkAction = (status: string) => {
        const newAttendance = { ...attendanceData };
        students.forEach(student => {
            // Apply only to filtered students if search is active
            if (student.user.name.toLowerCase().includes(searchTerm.toLowerCase())) {
                newAttendance[student.id] = status;
            }
        });
        setAttendanceData(newAttendance);
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            const records = Object.entries(attendanceData).map(([studentId, status]) => ({
                studentId: Number(studentId),
                status
            }));

            await api.post('/attendance', {
                classId: selectedClassId,
                subjectId: selectedSubjectId || null,
                date,
                records
            });

            alert('Attendance saved successfully!');
            if (viewMode === 'stats') fetchStats(); // Refresh stats if needed
        } catch (error) {
            console.error("Failed to save attendance", error);
            alert('Failed to save attendance');
        } finally {
            setSaving(false);
        }
    };

    const filteredStudents = students.filter(student =>
        student.user?.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8 pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Attendance</h1>
                    <p className="text-slate-500 font-medium italic">Monitor and manage daily student logs</p>
                </div>

                <div className="flex bg-slate-100/50 p-1.5 rounded-2xl border border-slate-100">
                    {[
                        { id: 'mark', label: 'Marking', icon: Check },
                        { id: 'calendar', label: 'Calendar', icon: Calendar },
                        { id: 'stats', label: 'Analytics', icon: UserCheck }
                    ].map((mode) => (
                        <button
                            key={mode.id}
                            onClick={() => setViewMode(mode.id as any)}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${viewMode === mode.id
                                ? 'bg-white shadow-lg shadow-blue-900/5 text-primary'
                                : 'text-slate-400 hover:text-slate-600'
                                }`}
                        >
                            <mode.icon className="w-4 h-4" />
                            <span className="hidden sm:inline">{mode.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Global Filters */}
            <Card className="p-2 border-none shadow-blue-900/5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="flex items-center bg-slate-50 rounded-xl px-4 py-1 border border-slate-100/50 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10 transition-all">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-3 shrink-0">Date</label>
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="w-full py-3 bg-transparent text-sm font-bold text-slate-700 outline-none"
                        />
                    </div>
                    <div className="flex items-center bg-slate-50 rounded-xl px-4 py-1 border border-slate-100/50 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10 transition-all">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-3 shrink-0">Class</label>
                        <select
                            value={selectedClassId}
                            onChange={(e) => setSelectedClassId(e.target.value)}
                            className="w-full py-3 bg-transparent text-sm font-bold text-slate-700 outline-none cursor-pointer"
                        >
                            <option value="">Choose Class</option>
                            {classes.map(cls => (
                                <option key={cls.id} value={cls.id}>{cls.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex items-center bg-slate-50 rounded-xl px-4 py-1 border border-slate-100/50 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10 transition-all">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-3 shrink-0">Subject</label>
                        <select
                            value={selectedSubjectId}
                            onChange={(e) => setSelectedSubjectId(e.target.value)}
                            className="w-full py-3 bg-transparent text-sm font-bold text-slate-700 outline-none cursor-pointer disabled:opacity-50"
                            disabled={!selectedClassId}
                        >
                            <option value="">All Subjects</option>
                            {subjects.map(sub => (
                                <option key={sub.id} value={sub.id}>{sub.name}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </Card>

            {/* Student-specific view */}
            {user?.role === 'student' ? (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Card className="p-6" noPadding>
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Attendance Rate</p>
                            <h3 className="text-3xl font-black mt-2">{statsLoading || studentLoading ? '–' : `${(stats?.percentage || 0).toFixed(1)}%`}</h3>
                            <p className="text-sm text-slate-500 mt-2">Last 12 months overview</p>
                        </Card>
                        <Card className="p-6" noPadding>
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Present</p>
                            <h3 className="text-3xl font-black mt-2">{stats?.present || 0}</h3>
                        </Card>
                        <Card className="p-6" noPadding>
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Absent</p>
                            <h3 className="text-3xl font-black mt-2">{stats?.absent || 0}</h3>
                        </Card>
                    </div>

                    <Card title="Attendance Calendar">
                        <div>
                            <AttendanceCalendar classId={user?.student?.class_id || user?.class_id || ''} />
                        </div>
                    </Card>

                    <Card title="Recent Records">
                        <div className="space-y-2">
                            {studentLoading ? (
                                <div className="py-8 text-center">Loading...</div>
                            ) : studentRecords.length === 0 ? (
                                <p className="text-sm text-slate-400">No attendance records yet.</p>
                            ) : (
                                studentRecords.slice(0, 10).map((r: any) => (
                                    <div key={r.id} className="flex items-center justify-between">
                                        <div>
                                            <p className="font-bold text-sm">{new Date(r.date).toLocaleDateString()}</p>
                                            <p className="text-xs text-slate-400">{r.status}</p>
                                        </div>
                                        <div className="text-sm text-slate-600">{r.remarks || ''}</div>
                                    </div>
                                ))
                            )}
                        </div>
                    </Card>
                </div>
            ) : !selectedClassId ? (
                <div className="text-center py-20 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                        <Users className="w-8 h-8 text-blue-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-700">Select a Class</h3>
                    <p className="text-slate-500 max-w-sm mx-auto mt-2">
                        Please select a class from the dropdown above to manage attendance.
                    </p>
                </div>
            ) : (
                <>
                    {viewMode === 'mark' && (
                        <div className="space-y-6">
                            <div className="flex flex-col md:flex-row justify-between gap-6">
                                <div className="relative w-full md:w-80">
                                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                                    <input
                                        type="text"
                                        placeholder="Fast search..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full pl-11 pr-4 py-3 bg-white border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary text-sm font-medium transition-all shadow-sm"
                                    />
                                </div>
                                <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
                                    <button
                                        onClick={() => window.print()}
                                        className="px-4 py-2 text-xs font-black uppercase tracking-widest text-primary bg-primary/5 hover:bg-primary/10 rounded-xl transition-colors shrink-0 flex items-center gap-2"
                                    >
                                        <FileDown className="w-4 h-4" />
                                        Print Report
                                    </button>
                                    <button
                                        onClick={() => handleBulkAction('present')}
                                        className="px-4 py-2 text-xs font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-colors shrink-0"
                                    >
                                        All Present
                                    </button>
                                    <button
                                        onClick={() => handleBulkAction('absent')}
                                        className="px-4 py-2 text-xs font-black uppercase tracking-widest text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors shrink-0"
                                    >
                                        All Absent
                                    </button>
                                    <Button onClick={handleSave} isLoading={saving} className="rounded-xl px-6 font-bold">
                                        Save Records
                                    </Button>
                                </div>
                            </div>

                            <Card noPadding className="border-none shadow-blue-900/5 overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead className="bg-slate-50/50 text-slate-400 font-black text-[10px] uppercase tracking-widest border-b border-slate-50">
                                            <tr>
                                                <th className="px-8 py-5 w-20">ID</th>
                                                <th className="px-8 py-5">Full Name</th>
                                                <th className="px-8 py-5 text-center">Status Selection</th>
                                                <th className="px-8 py-5">Internal Remarks</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50">
                                            {loading ? (
                                                <tr><td colSpan={4} className="p-20 text-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div><p className="text-slate-400 font-bold uppercase text-xs tracking-widest">Hydrating data...</p></td></tr>
                                            ) : filteredStudents.length === 0 ? (
                                                <tr><td colSpan={4} className="p-20 text-center font-bold text-slate-400 uppercase text-xs tracking-widest">No matching records</td></tr>
                                            ) : (
                                                filteredStudents.map((student) => (
                                                    <tr key={student.id} className="hover:bg-blue-50/30 transition-colors group">
                                                        <td className="px-8 py-5 text-slate-400 font-bold text-xs">#{student.id}</td>
                                                        <td className="px-8 py-5">
                                                            <div className="font-bold text-slate-900 text-sm group-hover:text-primary transition-colors">{student.user?.name}</div>
                                                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Student Account</div>
                                                        </td>
                                                        <td className="px-8 py-5">
                                                            <div className="flex justify-center gap-1.5 shrink-0">
                                                                {[
                                                                    { id: 'present', icon: Check, label: 'Present', color: 'text-emerald-600', activeClass: 'bg-emerald-100 border-emerald-300 shadow-lg shadow-emerald-500/10' },
                                                                    { id: 'absent', icon: X, label: 'Absent', color: 'text-red-600', activeClass: 'bg-red-100 border-red-300 shadow-lg shadow-red-500/10' },
                                                                    { id: 'late', icon: Clock, label: 'Late', color: 'text-amber-600', activeClass: 'bg-amber-100 border-amber-300 shadow-lg shadow-amber-500/10' },
                                                                    { id: 'excused', icon: Check, label: 'Excused', color: 'text-blue-600', activeClass: 'bg-blue-100 border-blue-300 shadow-lg shadow-blue-500/10' },
                                                                    { id: 'sick', icon: Heart, label: 'Sick', color: 'text-rose-600', activeClass: 'bg-rose-100 border-rose-300 shadow-lg shadow-rose-500/10' }
                                                                ].map((option) => (
                                                                    <button
                                                                        key={option.id}
                                                                        onClick={() => handleStatusChange(student.id, option.id)}
                                                                        className={`p-2.5 rounded-xl border-2 transition-all duration-300 relative ${attendanceData[student.id] === option.id
                                                                            ? option.activeClass
                                                                            : 'bg-white border-slate-100 text-slate-300 hover:border-slate-200 hover:text-slate-400'
                                                                            }`}
                                                                        title={option.label}
                                                                    >
                                                                        <option.icon className={`w-4 h-4 ${attendanceData[student.id] === option.id ? option.color : ''}`} />
                                                                        {attendanceData[student.id] === option.id && (
                                                                            <span className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full border-2 border-white ${option.color.replace('text', 'bg')}`}></span>
                                                                        )}
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        </td>
                                                        <td className="px-8 py-5">
                                                            <input
                                                                type="text"
                                                                placeholder="Add note..."
                                                                className="w-full px-4 py-2 border border-transparent hover:border-slate-100 focus:border-primary/20 rounded-xl text-xs bg-slate-50/50 focus:bg-white transition-all outline-none font-medium"
                                                            />
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </Card>
                        </div>
                    )}

                    {viewMode === 'calendar' && (
                        <AttendanceCalendar classId={selectedClassId} />
                    )}

                    {viewMode === 'stats' && stats && (
                        <AttendanceStats stats={stats} loading={statsLoading} />
                    )}
                </>
            )}
        </div>
    );
};

export default Attendance;
