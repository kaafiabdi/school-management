import React, { useState, useEffect } from 'react';
import { X, Users, Mail, Hash, GraduationCap, Search, User } from 'lucide-react';
import api from '../services/api';
import { getImageUrl } from '../utils/getImageUrl';
import Button from './Button';
import Input from './Input';

interface EnrolledStudentsModalProps {
    isOpen: boolean;
    onClose: () => void;
    classId: number;
    className: string;
}

const EnrolledStudentsModal: React.FC<EnrolledStudentsModalProps> = ({ isOpen, onClose, classId, className }) => {
    const [students, setStudents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (isOpen && classId) {
            fetchStudents();
        }
    }, [isOpen, classId]);

    const fetchStudents = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/classes/${classId}/students`);
            setStudents(response.data || []);
        } catch (error) {
            console.error("Failed to fetch class students", error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    const filteredStudents = students.filter(student =>
        student.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.user?.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-md flex items-center justify-center z-[100] p-4 animate-in fade-in duration-300">
            <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl overflow-hidden border border-white/20 flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-300">
                {/* Header */}
                <div className="bg-slate-50/50 p-8 border-b border-slate-100 flex justify-between items-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5 transform rotate-12 -mr-4 -mt-4 pointer-events-none">
                        <GraduationCap className="w-32 h-32" />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-1">
                            <span className="bg-blue-500 text-white text-[10px] px-2.5 py-1 rounded-full font-black uppercase tracking-wider shadow-lg shadow-blue-500/20">
                                Enrolled Students
                            </span>
                            <span className="text-slate-300">•</span>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">
                                Academic Year 2024-25
                            </span>
                        </div>
                        <h2 className="text-3xl font-black text-slate-900 tracking-tight">{className}</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="bg-white text-slate-400 hover:text-slate-600 p-2.5 rounded-2xl border border-slate-200 transition-all hover:shadow-lg hover:shadow-slate-200/50 relative z-10"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Sub-header / Filter */}
                <div className="px-8 py-6 bg-white border-b border-slate-50 flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="w-full md:w-2/3 relative">
                        <Input
                            placeholder="Search by name or email..."
                            value={searchTerm}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
                            className="pl-11 border-slate-100 bg-slate-50/50 focus:bg-white transition-all rounded-2xl"
                        />
                        <Search className="w-4 h-4 text-slate-400 absolute left-4 top-[14px]" />
                    </div>
                    <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-2xl border border-slate-100">
                        <Users className="w-4 h-4 text-blue-500" />
                        <span className="text-xs font-black text-slate-900">{filteredStudents.length}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Total</span>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-grow overflow-y-auto p-8 bg-slate-50/30 custom-scrollbar">
                    {loading ? (
                        <div className="h-64 flex flex-col items-center justify-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-6"></div>
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest animate-pulse">Retrieving Roster...</p>
                        </div>
                    ) : filteredStudents.length > 0 ? (
                        <div className="grid grid-cols-1 gap-4">
                            {filteredStudents.map((student) => (
                                <div key={student.id} className="group flex items-center gap-5 p-5 bg-white rounded-2xl border border-slate-100 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300">
                                    <div className="relative">
                                        <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:bg-blue-50 transition-colors border border-slate-100 group-hover:border-blue-100 text-slate-400 group-hover:text-blue-500">
                                            {student.profile_picture ? (
                                                <img src={getImageUrl(student.profile_picture)} alt={student.user?.name} className="w-full h-full object-cover rounded-2xl" />
                                            ) : (
                                                <User className="w-6 h-6 stroke-[2.5]" />
                                            )}
                                        </div>
                                        <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-white rounded-lg shadow-sm border border-slate-100 flex items-center justify-center">
                                            <Hash className="w-3 h-3 text-slate-400" />
                                        </div>
                                    </div>
                                    <div className="flex-grow min-w-0">
                                        <div className="flex items-center gap-2 mb-0.5">
                                            <h4 className="font-black text-slate-900 tracking-tight truncate group-hover:text-blue-600 transition-colors">
                                                {student.user?.name}
                                            </h4>
                                            <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-[9px] font-black text-slate-500 uppercase tracking-tighter shrink-0">
                                                ID: {student.id}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-1.5 text-slate-400 group-hover:text-slate-600 transition-colors">
                                                <Mail className="w-3 h-3" />
                                                <span className="text-[11px] font-medium truncate">{student.user?.email}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="shrink-0 flex items-center gap-2">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="w-10 h-10 rounded-xl p-0 hover:bg-blue-50 text-slate-300 hover:text-blue-500 border border-transparent hover:border-blue-100 transition-all"
                                        >
                                            <Users className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="h-64 flex flex-col items-center justify-center bg-white rounded-3xl border border-dashed border-slate-200">
                            <div className="w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center mb-6">
                                <Users className="w-10 h-10 text-slate-200" />
                            </div>
                            <h3 className="text-xl font-black text-slate-900 tracking-tight">Roster empty</h3>
                            <p className="text-sm text-slate-400 font-medium max-w-xs text-center mt-2 leading-relaxed">
                                No students match your search criteria or are currently enrolled in this unit.
                            </p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-8 bg-slate-50/50 border-t border-slate-100 flex justify-end">
                    <Button onClick={onClose} variant="outline" className="px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border-slate-200 bg-white">
                        Dismiss
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default EnrolledStudentsModal;
