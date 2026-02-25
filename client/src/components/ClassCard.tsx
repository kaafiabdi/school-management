import React from 'react';
import { Users, BookOpen, GraduationCap, ChevronRight, Trash2, Edit2 } from 'lucide-react';
import Card from './Card';
import Button from './Button';

interface ClassCardProps {
    classItem: any;
    onAssignSubject: (classItem: any) => void;
    onViewStudents: (classItem: any) => void;
    onDeleteClass?: (classItem: any) => void;
    onEditClass?: (classItem: any) => void;
}

const ClassCard: React.FC<ClassCardProps> = ({ classItem, onAssignSubject, onViewStudents, onDeleteClass, onEditClass }) => {
    return (
        <Card className="flex flex-col h-full hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 border-none group isolate overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity -mr-4 -mt-4 transform rotate-12 pointer-events-none">
                <GraduationCap className="w-24 h-24" />
            </div>

            <div className="flex justify-between items-start mb-6">
                <div>
                    <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] mb-1 block">Administrative Unit</span>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">{classItem.name}</h3>
                    <div className="flex items-center gap-2 mt-2">
                        <span className="bg-blue-50 text-blue-600 text-[10px] px-2 py-0.5 rounded-lg font-black uppercase tracking-wider border border-blue-100/50">
                            Grade {classItem.grade_level}
                        </span>
                        <div className="w-1 h-1 rounded-full bg-slate-200"></div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Primary Wing</span>
                    </div>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {onEditClass && (
                        <button
                            onClick={() => onEditClass(classItem)}
                            className="text-slate-300 hover:text-blue-600 hover:bg-blue-50 p-2 rounded-xl transition-all"
                            title="Edit Class"
                        >
                            <Edit2 className="w-4 h-4" />
                        </button>
                    )}
                    {onDeleteClass && (
                        <button
                            onClick={() => onDeleteClass(classItem)}
                            className="text-slate-300 hover:text-red-600 hover:bg-red-50 p-2 rounded-xl transition-all"
                            title="Delete Class"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>

            <div className="space-y-4 mb-8 flex-grow">
                <div className="p-4 rounded-2xl bg-slate-50/50 border border-slate-100 group-hover:bg-white group-hover:border-blue-100 transition-all duration-300">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <Users className="w-4 h-4 text-slate-400 group-hover:text-blue-500 transition-colors" />
                            <span className="text-xs font-black text-slate-600 uppercase tracking-widest">Enrolled Students</span>
                        </div>
                        <span className="text-sm font-black text-slate-900">{classItem.studentCount || 0}</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${Math.min(100, (classItem.studentCount || 0) * 2)}%` }}></div>
                    </div>
                </div>

                <div className="flex items-center justify-between px-2">
                    <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-slate-400" />
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Subject Allocation</span>
                    </div>
                    <span className="text-xs font-black text-slate-900">{classItem.Subjects?.length || 0} Modules</span>
                </div>
            </div>

            <div className="flex gap-2 mt-auto pt-6 border-t border-slate-50">
                <Button
                    variant="ghost"
                    size="sm"
                    className="flex-1 text-[10px] font-black uppercase tracking-widest text-primary hover:bg-blue-50 rounded-xl"
                    onClick={() => onAssignSubject(classItem)}
                >
                    Assign Modules
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    className="px-4 border-slate-200 hover:bg-slate-50 rounded-xl"
                    onClick={() => onViewStudents(classItem)}
                >
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                </Button>
            </div>
        </Card>
    );
};

export default ClassCard;
