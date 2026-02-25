import React, { useState, useEffect } from 'react';
import { Plus, X, Search, LayoutGrid, List, SlidersHorizontal } from 'lucide-react';
import api from '../services/api';
import ClassCard from '../components/ClassCard';
import EnrolledStudentsModal from '../components/EnrolledStudentsModal';
import Button from '../components/Button';
import Input from '../components/Input';
import Card from '../components/Card';

const Classes = () => {
    const [classes, setClasses] = useState<any[]>([]);
    const [subjects, setSubjects] = useState<any[]>([]);
    const [teachers, setTeachers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isAssignOpen, setIsAssignOpen] = useState(false);
    const [selectedClass, setSelectedClass] = useState<any>(null);
    const [editingClass, setEditingClass] = useState<any>(null);
    const [viewClass, setViewClass] = useState<any>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [isViewStudentsOpen, setIsViewStudentsOpen] = useState(false);

    // Form States
    const [formData, setFormData] = useState({ name: '', grade_level: '' });
    const [assignData, setAssignData] = useState({ subjectId: '', teacherId: '' });

    const fetchClasses = async () => {
        try {
            setLoading(true);
            const response = await api.get('/classes');
            setClasses(response.data || []);
        } catch (error) {
            console.error("Failed to fetch classes", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchDropdowns = async () => {
        try {
            const [subjRes, teachRes] = await Promise.all([
                api.get('/subjects'),
                api.get('/teachers')
            ]);
            setSubjects(subjRes.data.subjects || []);
            const teachersList = teachRes.data.teachers || [];
            teachersList.sort((a: any, b: any) => (a.user?.name || a.User?.name || '').localeCompare(b.user?.name || b.User?.name || ''));
            setTeachers(teachersList);
        } catch (error) {
            console.error("Failed to fetch dropdowns", error);
        }
    };

    useEffect(() => {
        fetchClasses();
        fetchDropdowns();
    }, []);

    const handleCreateClass = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingClass) {
                await api.put(`/classes/${editingClass.id}`, formData);
            } else {
                await api.post('/classes', formData);
            }
            fetchClasses();
            setIsFormOpen(false);
            setEditingClass(null);
            setFormData({ name: '', grade_level: '' });
        } catch (error) {
            alert('Failed to create class');
        }
    };

    const handleEditClass = (classItem: any) => {
        setEditingClass(classItem);
        setFormData({ name: classItem.name || '', grade_level: classItem.grade_level || '' });
        setIsFormOpen(true);
    };

    const handleAssignSubject = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post(`/classes/${selectedClass.id}/subjects`, assignData);
            fetchClasses();
            setIsAssignOpen(false);
            setAssignData({ subjectId: '', teacherId: '' });
        } catch (error) {
            alert('Failed to assign subject');
        }
    };

    const handleDeleteClass = async (classItem: any) => {
        const confirmMessage = `Are you sure you want to delete "${classItem.name}"?\n\nThis action cannot be undone.`;
        if (!window.confirm(confirmMessage)) return;

        try {
            await api.delete(`/classes/${classItem.id}`);
            fetchClasses();
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || 'Failed to delete class';
            alert(errorMessage);
        }
    };

    const filteredClasses = classes.filter(cls =>
        cls.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (cls.grade_level && cls.grade_level.toString().includes(searchTerm))
    );

    return (
        <div className="space-y-8 pb-10 fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Academic Units</h1>
                    <p className="text-slate-500 font-medium mt-1">Configure classes and subject distribution</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="hidden sm:flex bg-slate-100/50 p-1 rounded-xl border border-slate-200/60">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm text-primary' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                            <LayoutGrid className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-primary' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                            <List className="w-4 h-4" />
                        </button>
                    </div>
                    <Button onClick={() => setIsFormOpen(true)} className="saas-button-primary shadow-lg shadow-blue-500/20">
                        <Plus className="w-4 h-4 mr-2" />
                        Create Unit
                    </Button>
                </div>
            </div>

            {/* Filters */}
            <Card className="p-4 border-none shadow-sm bg-slate-50/50">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="w-full md:w-1/3 relative">
                        <Input
                            placeholder="Filter by name or grade..."
                            value={searchTerm}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
                            className="pl-11 border-slate-200 bg-white"
                        />
                        <Search className="w-4 h-4 text-slate-400 absolute left-4 top-[14px]" />
                    </div>
                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none bg-slate-100 px-3 py-2 rounded-lg">
                            Active Units: {filteredClasses.length}
                        </div>
                        <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:border-blue-200 transition-all">
                            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
                            <span>Advanced Filters</span>
                        </button>
                    </div>
                </div>
            </Card>

            {loading ? (
                <div className="h-64 flex flex-col items-center justify-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mb-4"></div>
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest animate-pulse">Synchronizing Data...</p>
                </div>
            ) : (
                <div className={viewMode === 'grid'
                    ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                    : "flex flex-col gap-4"
                }>
                    {filteredClasses.length > 0 ? (
                        filteredClasses.map((cls) => (
                            <ClassCard
                                key={cls.id}
                                classItem={cls}
                                onAssignSubject={(c) => {
                                    setSelectedClass(c);
                                    setIsAssignOpen(true);
                                }}
                                onViewStudents={(c) => {
                                    setViewClass(c);
                                    setIsViewStudentsOpen(true);
                                }}
                                onDeleteClass={handleDeleteClass}
                                onEditClass={handleEditClass}
                            />
                        ))
                    ) : (
                        <div className="col-span-full flex flex-col items-center justify-center py-24 bg-white rounded-3xl border border-dashed border-slate-200 shadow-sm">
                            <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-4">
                                <Search className="w-8 h-8 text-slate-200" />
                            </div>
                            <h3 className="text-lg font-black text-slate-900 tracking-tight">No units found</h3>
                            <p className="text-sm text-slate-400 font-medium">Try adjusting your filters or create a new unit.</p>
                        </div>
                    )}
                </div>
            )}

            {/* Create Class Modal */}
            {isFormOpen && (
                <div className="fixed inset-0 bg-slate-950/20 backdrop-blur-md flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-white/20 fade-in scale-in">
                        <div className="bg-slate-50 p-6 border-b border-slate-100 flex justify-between items-center">
                                        <div>
                                            <h2 className="text-xl font-black text-slate-900 tracking-tight">{editingClass ? 'Edit Academic Unit' : 'New Academic Unit'}</h2>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Administrative Creation</p>
                                        </div>
                                        <button onClick={() => { setIsFormOpen(false); setEditingClass(null); setFormData({ name: '', grade_level: '' }); }} className="bg-white text-slate-400 hover:text-slate-600 p-2 rounded-xl border border-slate-200 transition-all"><X className="w-5 h-5" /></button>
                        </div>
                        <form onSubmit={handleCreateClass} className="p-8 space-y-6">
                            <Input
                                label="Official Designation"
                                value={formData.name}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="e.g. Science Batch A-10"
                                required
                            />
                            <Input
                                label="Academic Grade Level"
                                value={formData.grade_level}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, grade_level: e.target.value })}
                                placeholder="e.g. 10"
                                type="number"
                                required
                            />
                            <div className="pt-4">
                                <Button type="submit" className="w-full saas-button-primary py-4 text-xs font-black uppercase tracking-widest shadow-xl shadow-blue-500/10">Initialize Unit</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Assign Subject Modal */}
            {isAssignOpen && (
                <div className="fixed inset-0 bg-slate-950/20 backdrop-blur-md flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-white/20 fade-in scale-in">
                        <div className="bg-slate-50 p-6 border-b border-slate-100 flex justify-between items-center">
                            <div>
                                <h2 className="text-xl font-black text-slate-900 tracking-tight">Module Allocation</h2>
                                <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mt-1">Relating to Unit: {selectedClass?.name}</p>
                            </div>
                            <button onClick={() => setIsAssignOpen(false)} className="bg-white text-slate-400 hover:text-slate-600 p-2 rounded-xl border border-slate-200 transition-all"><X className="w-5 h-5" /></button>
                        </div>
                        <form onSubmit={handleAssignSubject} className="p-8 space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <LayoutGrid className="w-3 h-3 text-blue-500" />
                                    Available Modules
                                </label>
                                <select
                                    required
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all font-bold text-slate-700"
                                    value={assignData.subjectId}
                                    onChange={e => setAssignData({ ...assignData, subjectId: e.target.value })}
                                >
                                    <option value="" className="font-sans">Select Module</option>
                                    {subjects.map(sub => <option key={sub.id} value={sub.id}>{sub.name} (ID: {sub.code})</option>)}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <Plus className="w-3 h-3 text-indigo-500" />
                                    Lead Educator
                                </label>
                                <select
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all font-bold text-slate-700"
                                    value={assignData.teacherId}
                                    onChange={e => setAssignData({ ...assignData, teacherId: e.target.value })}
                                >
                                    <option value="">Select Educator (Optional)</option>
                                    {teachers.map(t => <option key={t.id} value={t.id}>{t.User?.name || t.user?.name}</option>)}
                                </select>
                            </div>
                            <div className="pt-4 bg-slate-50 -mx-8 -mb-8 p-8 border-t border-slate-100">
                                <Button type="submit" className="w-full saas-button-primary py-4 text-xs font-black uppercase tracking-widest shadow-xl shadow-blue-500/10">Authorize Allocation</Button>
                                <p className="text-[9px] text-center text-slate-400 font-bold uppercase tracking-widest mt-4 leading-relaxed">By authorizing, you are creating a permanent linkage between this module and the unit.</p>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Enrolled Students Modal */}
            <EnrolledStudentsModal
                isOpen={isViewStudentsOpen}
                onClose={() => setIsViewStudentsOpen(false)}
                classId={viewClass?.id}
                className={viewClass?.name}
            />
        </div>
    );
};

export default Classes;
