import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import { Users, BookOpen, Calendar, Clock, GraduationCap } from 'lucide-react';
import api from '../services/api';
import Table from '../components/Table';

const TeacherDashboard = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        classes: 0,
        marketing: 0,
        subjects: 0
    });
    const [schedule, setSchedule] = useState<any[]>([]);

    useEffect(() => {
        const fetchTeacherData = async () => {
            try {
                // We need the teacher ID. 
                // Checks for user.Teacher or user.teacher due to Sequelize casing
                const teacherProfile = user?.Teacher || user?.teacher;

                if (!teacherProfile?.id) {
                    console.error("No teacher profile found on user object");
                    return;
                }

                const response = await api.get(`/teachers/${teacherProfile.id}`);
                const teacherData = response.data;

                // Extract Classes and Subjects from the updated controller response
                // Structure: teacher -> ClassSubjects -> Class / Subject
                const classSubjects = teacherData.ClassSubjects || [];

                // Calculate stats
                // Unique classes
                const uniqueClasses = new Set(classSubjects.map((cs: any) => cs.Class?.id)).size;
                // Unique subjects
                const uniqueSubjects = new Set(classSubjects.map((cs: any) => cs.Subject?.id)).size;

                setStats({
                    classes: uniqueClasses,
                    subjects: uniqueSubjects,
                    marketing: 0 // Placeholder
                });

                // Format Schedule
                const formattedSchedule = classSubjects.map((cs: any) => ({
                    id: cs.id,
                    subject: cs.Subject?.name,
                    class: cs.Class?.name,
                    code: cs.Subject?.code,
                    time: '09:00 AM' // Placeholder time
                }));
                setSchedule(formattedSchedule);

            } catch (error) {
                console.error("Failed to fetch teacher data", error);
            } finally {
                setLoading(false);
            }
        };

        if (user) fetchTeacherData();
    }, [user]);

    const columns = [
        { header: 'Subject', accessor: 'subject' },
        { header: 'Class', accessor: 'class' },
        { header: 'Code', accessor: 'code' },
        { header: 'Time', accessor: 'time' },
    ];

    if (loading) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-8">
            <div className="relative overflow-hidden bg-gradient-to-r from-blue-900 to-primary rounded-[2.5rem] p-10 text-white shadow-2xl shadow-blue-900/20">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20 blur-3xl"></div>
                <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                            <GraduationCap className="w-6 h-6 text-white" />
                        </div>
                        <p className="text-blue-100 font-bold uppercase text-xs tracking-widest">Teacher Portal</p>
                    </div>
                    <h1 className="text-4xl font-black tracking-tight">Welcome, <span className="opacity-90">{user?.name}</span></h1>
                    <p className="text-blue-100/80 mt-2 font-medium max-w-xl">Manage your classes, track attendance, and grade students all in one place.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="border-none shadow-sm hover:shadow-md transition-all group">
                    <div className="flex items-center gap-4">
                        <div className="p-4 rounded-2xl bg-indigo-50 text-indigo-600 group-hover:scale-110 transition-transform">
                            <BookOpen className="w-8 h-8" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Assigned Classes</p>
                            <h3 className="text-3xl font-black text-slate-900">{stats.classes}</h3>
                        </div>
                    </div>
                </Card>
                <Card className="border-none shadow-sm hover:shadow-md transition-all group">
                    <div className="flex items-center gap-4">
                        <div className="p-4 rounded-2xl bg-purple-50 text-purple-600 group-hover:scale-110 transition-transform">
                            <Users className="w-8 h-8" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Subjects</p>
                            <h3 className="text-3xl font-black text-slate-900">{stats.subjects}</h3>
                        </div>
                    </div>
                </Card>
                <Card className="border-none shadow-sm hover:shadow-md transition-all group">
                    <div className="flex items-center gap-4">
                        <div className="p-4 rounded-2xl bg-orange-50 text-orange-600 group-hover:scale-110 transition-transform">
                            <Clock className="w-8 h-8" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Hours / Week</p>
                            <h3 className="text-3xl font-black text-slate-900">--</h3>
                        </div>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <Card title="My Schedule" description="Your assigned subjects and classes">
                        <Table
                            data={schedule}
                            columns={columns}
                            keyField="id"
                            emptyMessage="No classes assigned."
                        />
                    </Card>
                </div>
                <div>
                    <Card title="Quick Actions" description="Instructor tools">
                        <div className="space-y-3">
                            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-4 cursor-pointer hover:bg-white hover:shadow-md transition-all">
                                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-primary">
                                    <Calendar className="w-5 h-5" />
                                </div>
                                <div className="font-bold text-slate-700 text-sm">Mark Attendance</div>
                            </div>
                            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-4 cursor-pointer hover:bg-white hover:shadow-md transition-all">
                                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                                    <BookOpen className="w-5 h-5" />
                                </div>
                                <div className="font-bold text-slate-700 text-sm">Upload Grades</div>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default TeacherDashboard;
