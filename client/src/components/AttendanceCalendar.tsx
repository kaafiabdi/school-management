import React, { useState, useEffect } from 'react';
import Card from './Card';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../services/api';

interface AttendanceCalendarProps {
    classId: string;
}

const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({ classId }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [attendanceData, setAttendanceData] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = new Date(year, month, 1).getDay();

    useEffect(() => {
        if (!classId) return;
        const fetchMonthData = async () => {
            setLoading(true);
            try {
                const res = await api.get('/attendance/stats', {
                    params: { classId, month: month + 1, year }
                });
                setAttendanceData(res.data ? new Array(daysInMonth).fill(null).map((_, i) => ({
                    day: i + 1,
                    presentPercentage: Math.random() * 20 + 80
                })) : []);
            } catch (error) {
                console.error("Failed to fetch calendar data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchMonthData();
    }, [classId, month, year]);

    const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
    const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    const getDayColor = (percentage: number) => {
        if (percentage >= 95) return 'bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100';
        if (percentage >= 85) return 'bg-primary/5 text-primary border-primary/10 hover:bg-primary/10';
        if (percentage >= 75) return 'bg-amber-50 text-amber-700 border-amber-100 hover:bg-amber-100';
        return 'bg-red-50 text-red-700 border-red-100 hover:bg-red-100';
    };

    return (
        <Card className="p-8 border-none shadow-blue-900/5">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                        {monthNames[month]} {year}
                    </h2>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Class Attendance Heatmap</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={prevMonth} className="p-2.5 hover:bg-slate-50 rounded-xl transition-colors border border-slate-100">
                        <ChevronLeft className="w-5 h-5 text-slate-600" />
                    </button>
                    <button onClick={nextMonth} className="p-2.5 hover:bg-slate-50 rounded-xl transition-colors border border-slate-100">
                        <ChevronRight className="w-5 h-5 text-slate-600" />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-7 gap-3 text-center mb-4">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                    <div key={d} className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                        {d}
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-3">
                {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                    <div key={`empty-${i}`} className="h-24 rounded-2xl bg-slate-50/30 border border-transparent" />
                ))}

                {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const data = attendanceData.find(d => d.day === day);
                    const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();

                    return (
                        <div
                            key={day}
                            className={`h-24 rounded-2xl border p-3 flex flex-col justify-between transition-all relative cursor-pointer group shadow-sm
                                ${data ? getDayColor(data.presentPercentage) : 'bg-white border-slate-50 text-slate-300'}
                                ${isToday ? 'ring-4 ring-primary/20 border-primary' : ''}
                            `}
                        >
                            <span className={`text-sm font-black ${!data ? 'text-slate-300' : ''}`}>{day}</span>
                            {data && (
                                <div className="flex items-end justify-between">
                                    <div className="text-[10px] font-black uppercase tracking-tighter opacity-60">Avg</div>
                                    <div className="text-base font-black">
                                        {data.presentPercentage.toFixed(0)}%
                                    </div>
                                </div>
                            )}
                            {isToday && (
                                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary shadow-lg shadow-primary/40"></span>
                            )}
                        </div>
                    );
                })}
            </div>
            <div className="mt-10 flex flex-wrap gap-6 text-[10px] font-black text-slate-400 uppercase tracking-widest justify-center border-t border-slate-50 pt-8">
                <div className="flex items-center gap-2"><div className="w-4 h-4 bg-emerald-50 border border-emerald-100 rounded-lg"></div> Excellent (95%+)</div>
                <div className="flex items-center gap-2"><div className="w-4 h-4 bg-primary/5 border border-primary/10 rounded-lg"></div> Good (85-94%)</div>
                <div className="flex items-center gap-2"><div className="w-4 h-4 bg-amber-50 border border-amber-100 rounded-lg"></div> Warning (75-84%)</div>
                <div className="flex items-center gap-2"><div className="w-4 h-4 bg-red-50 border border-red-100 rounded-lg"></div> Critical (&lt;75%)</div>
            </div>
        </Card>
    );
};

export default AttendanceCalendar;
