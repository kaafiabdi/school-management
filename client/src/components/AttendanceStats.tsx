import React from 'react';
import Card from './Card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { UserCheck, UserX, Clock, AlertCircle } from 'lucide-react';

interface AttendanceStatsProps {
    stats: {
        present: number;
        absent: number;
        late: number;
        excused: number;
        sick: number;
        studentStats: Record<string, any>;
    };
    loading: boolean;
}

const AttendanceStats: React.FC<AttendanceStatsProps> = ({ stats, loading }) => {
    if (loading) return <div className="p-20 text-center"><div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full mx-auto"></div></div>;

    const data = [
        { name: 'Present', value: stats.present, color: '#0ea5e9' },
        { name: 'Absent', value: stats.absent, color: '#64748b' },
        { name: 'Late', value: stats.late, color: '#f59e0b' },
        { name: 'Excused', value: stats.excused, color: '#3b82f6' },
        { name: 'Sick', value: stats.sick, color: '#ef4444' },
    ].filter(item => item.value > 0);

    const atRiskStudents = Object.values(stats.studentStats || {})
        .filter((s: any) => s.percentage < 75)
        .sort((a: any, b: any) => a.percentage - b.percentage);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Overview Cards */}
            <div className="lg:col-span-2 space-y-8">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                        { label: 'Present', value: stats.present, color: 'bg-blue-500', icon: UserCheck },
                        { label: 'Absent', value: stats.absent, color: 'bg-slate-400', icon: UserX },
                        { label: 'Late', value: stats.late, color: 'bg-amber-500', icon: Clock },
                        { label: 'Sick', value: stats.sick, color: 'bg-rose-500', icon: AlertCircle },
                    ].map((s, i) => (
                        <Card key={i} className="flex flex-col items-center justify-center p-6 border-none shadow-blue-900/5 group" noPadding>
                            <div className={`p-3 rounded-2xl ${s.color} bg-opacity-10 mb-3 transition-transform group-hover:scale-110`}>
                                <s.icon className={`w-6 h-6 ${s.color.replace('bg-', 'text-')}`} />
                            </div>
                            <span className="text-3xl font-black text-slate-900">{s.value}</span>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{s.label}</span>
                        </Card>
                    ))}
                </div>

                <Card title="Attendance Distribution" description="Visual breakdown of status types" className="border-none shadow-blue-900/5">
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={70}
                                    outerRadius={100}
                                    paddingAngle={8}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {data.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                    itemStyle={{ fontWeight: 'bold', fontSize: '12px' }}
                                />
                                <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontWeight: 'bold', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>

            {/* At Risk List */}
            <div className="space-y-6">
                <Card title="High Priority Alerts" className="border-none shadow-blue-900/5 border-l-4 border-l-rose-500">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Attendance below 75% threshold</p>
                    {atRiskStudents.length > 0 ? (
                        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                            {atRiskStudents.map((student: any, index: number) => (
                                <div key={index} className="flex justify-between items-center p-4 bg-slate-50/50 rounded-2xl border border-slate-100 group hover:border-rose-200 transition-colors">
                                    <div>
                                        <p className="font-bold text-slate-800">{student.name}</p>
                                        <p className="text-[10px] font-black text-rose-500 uppercase tracking-tighter">{student.absent} Recorded Absences</p>
                                    </div>
                                    <div className="flex flex-col items-end">
                                        <span className="font-black text-rose-600 text-lg">
                                            {student.percentage.toFixed(0)}%
                                        </span>
                                        <div className="w-12 h-1 bg-slate-200 rounded-full mt-1 overflow-hidden">
                                            <div className="h-full bg-rose-500" style={{ width: `${student.percentage}%` }}></div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <UserCheck className="w-8 h-8 text-primary" />
                            </div>
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest px-4">All students are meeting attendance targets</p>
                        </div>
                    )}
                </Card>

                <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-6 rounded-2xl text-white shadow-xl">
                    <h4 className="font-black text-sm uppercase tracking-widest opacity-60">Insight</h4>
                    <p className="mt-4 text-sm font-medium leading-relaxed">Most absences occur on <span className="text-blue-400 font-bold">Mondays</span> and <span className="text-blue-400 font-bold">Fridays</span>. Consider parent meetings for flagged students.</p>
                </div>
            </div>
        </div>
    );
};

export default AttendanceStats;
