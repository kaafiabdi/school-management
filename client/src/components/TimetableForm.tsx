import React, { useState, useEffect } from 'react';
import { X, Clock, MapPin, User, BookOpen, LayoutGrid } from 'lucide-react';
import api from '../services/api';
import Button from './Button';
import Input from './Input';

interface TimetableFormProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    initialData?: any;
    classes: any[];
    subjects: any[];
    teachers: any[];
}

const TimetableForm: React.FC<TimetableFormProps> = ({
    isOpen,
    onClose,
    onSuccess,
    initialData,
    classes,
    subjects,
    teachers
}) => {
    const [formData, setFormData] = useState({
        dayOfWeek: 'Monday',
        startTime: '08:00',
        endTime: '09:00',
        roomNumber: '',
        classId: '',
        subjectId: '',
        teacherId: ''
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    useEffect(() => {
        if (initialData) {
            setFormData({
                dayOfWeek: initialData.day_of_week || 'Monday',
                startTime: initialData.start_time.substring(0, 5) || '08:00',
                endTime: initialData.end_time.substring(0, 5) || '09:00',
                roomNumber: initialData.room_number || '',
                classId: initialData.class_id?.toString() || '',
                subjectId: initialData.subject_id?.toString() || '',
                teacherId: initialData.teacher_id?.toString() || ''
            });
        } else {
            setFormData({
                dayOfWeek: 'Monday',
                startTime: '08:00',
                endTime: '09:00',
                roomNumber: '',
                classId: '',
                subjectId: '',
                teacherId: ''
            });
        }
    }, [initialData, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            if (initialData) {
                await api.put(`/timetable/${initialData.id}`, formData);
            } else {
                await api.post('/timetable', formData);
            }
            onSuccess();
            onClose();
        } catch (err: any) {
            console.error("Error saving timetable entry", err);
            setError(err.response?.data?.message || "Failed to save timetable entry");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-slate-950/20 backdrop-blur-md flex items-center justify-center z-[100] p-4">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-white/20 fade-in scale-in flex flex-col max-h-[90vh]">
                <div className="bg-slate-50 p-6 border-b border-slate-100 flex justify-between items-center sticky top-0 z-10">
                    <div>
                        <h2 className="text-xl font-black text-slate-900 tracking-tight">
                            {initialData ? 'Update Session' : 'Schedule New Session'}
                        </h2>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
                            {initialData ? 'Modifying existing entry' : 'Administrative allocation'}
                        </p>
                    </div>
                    <button onClick={onClose} className="bg-white text-slate-400 hover:text-slate-600 p-2 rounded-xl border border-slate-200 transition-all font-sans">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto">
                    {error && (
                        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-[10px] font-black uppercase tracking-widest flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                            {error}
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <Clock className="w-3 h-3 text-blue-500" />
                                Start Time
                            </label>
                            <input
                                type="time"
                                required
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all font-bold text-slate-700 font-sans"
                                value={formData.startTime}
                                onChange={e => setFormData({ ...formData, startTime: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <Clock className="w-3 h-3 text-indigo-500" />
                                End Time
                            </label>
                            <input
                                type="time"
                                required
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all font-bold text-slate-700 font-sans"
                                value={formData.endTime}
                                onChange={e => setFormData({ ...formData, endTime: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <LayoutGrid className="w-3 h-3 text-primary" />
                            Day of Week
                        </label>
                        <select
                            required
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all font-bold text-slate-700 font-sans"
                            value={formData.dayOfWeek}
                            onChange={e => setFormData({ ...formData, dayOfWeek: e.target.value })}
                        >
                            {days.map(day => <option key={day} value={day}>{day}</option>)}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <MapPin className="w-3 h-3 text-emerald-500" />
                            Venue / Room Designation
                        </label>
                        <Input
                            placeholder="e.g. Block A, Room 101"
                            value={formData.roomNumber}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, roomNumber: e.target.value })}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <BookOpen className="w-3 h-3 text-orange-500" />
                            Module / Subject
                        </label>
                        <select
                            required
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all font-bold text-slate-700 font-sans"
                            value={formData.subjectId}
                            onChange={e => setFormData({ ...formData, subjectId: e.target.value })}
                        >
                            <option value="">Select Subject</option>
                            {subjects.map(sub => <option key={sub.id} value={sub.id}>{sub.name} ({sub.code})</option>)}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <LayoutGrid className="w-3 h-3 text-purple-500" />
                                Target Class
                            </label>
                            <select
                                required
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all font-bold text-slate-700 font-sans"
                                value={formData.classId}
                                onChange={e => setFormData({ ...formData, classId: e.target.value })}
                            >
                                <option value="">Select Class</option>
                                {classes.map(cls => <option key={cls.id} value={cls.id}>{cls.name}</option>)}
                            </select>
                            {formData.classId && (
                                <div className="mt-2 flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                                    <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">
                                        Ardayda ku jirta: {classes.find(c => c.id.toString() === formData.classId)?.studentCount || 0}
                                    </p>
                                </div>
                            )}
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <User className="w-3 h-3 text-pink-500" />
                                Assigned Teacher
                            </label>
                            <select
                                required
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all font-bold text-slate-700 font-sans"
                                value={formData.teacherId}
                                onChange={e => setFormData({ ...formData, teacherId: e.target.value })}
                            >
                                <option value="">Select Teacher</option>
                                {teachers.map(t => <option key={t.id} value={t.id}>{t.user?.name || t.User?.name}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="pt-6 border-t border-slate-100 flex gap-4">
                        <Button
                            type="button"
                            className="bg-slate-100 border-slate-200 text-slate-600 font-black uppercase tracking-widest text-[10px] py-4 w-1/3 rounded-2xl hover:bg-slate-200"
                            onClick={onClose}
                        >
                            Discard
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full saas-button-primary py-4 text-xs font-black uppercase tracking-widest shadow-xl shadow-blue-500/10"
                        >
                            {loading ? 'Processing...' : (initialData ? 'Apply Changes' : 'Confirm Allocation')}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TimetableForm;
