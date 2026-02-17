import React, { useState, useEffect } from 'react';
import { Plus, Search, X, Book, Edit, Trash2, Library, BookOpen, Layers } from 'lucide-react';
import api from '../services/api';
import Table from '../components/Table';
import Button from '../components/Button';
import Input from '../components/Input';
import Card from '../components/Card';
import SubjectEditModal from '../components/SubjectEditModal';

const Subjects = () => {
    const [subjects, setSubjects] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [selectedSubject, setSelectedSubject] = useState<any>(null);
    const [formData, setFormData] = useState({ name: '', code: '', description: '' });
    const [searchTerm, setSearchTerm] = useState('');

    const fetchSubjects = async () => {
        try {
            setLoading(true);
            const response = await api.get('/subjects', { params: { search: searchTerm } });
            setSubjects(response.data.subjects || []);
        } catch (error) {
            console.error("Failed to fetch subjects", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchSubjects();
        }, 500);
        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    const handleCreateSubject = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/subjects', formData);
            fetchSubjects();
            setIsFormOpen(false);
            setFormData({ name: '', code: '', description: '' });
        } catch (error) {
            alert('Failed to create subject');
        }
    };

    const handleEditSubject = (subject: any) => {
        setSelectedSubject(subject);
        setIsEditOpen(true);
    };

    const handleDeleteSubject = async (subject: any) => {
        const confirmMessage = `Are you sure you want to delete "${subject.name}" (${subject.code})?\n\nThis action cannot be undone.`;
        if (!window.confirm(confirmMessage)) return;

        try {
            await api.delete(`/subjects/${subject.id}`);
            fetchSubjects();
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || 'Failed to delete subject';
            alert(errorMessage);
        }
    };

    const columns = [
        {
            header: 'Official Code',
            accessor: (sub: any) => (
                <span className="font-black text-[10px] text-blue-600 bg-blue-50/50 px-2.5 py-1 rounded-lg border border-blue-100 uppercase tracking-widest font-mono">
                    {sub.code}
                </span>
            )
        },
        {
            header: 'Module Nomenclature',
            accessor: (sub: any) => (
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-100">
                        <Book className="w-4 h-4 text-slate-400 group-hover:text-primary transition-colors" />
                    </div>
                    <div>
                        <span className="font-black text-slate-900 tracking-tight text-sm">{sub.name}</span>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Base Module</p>
                    </div>
                </div>
            )
        },
        {
            header: 'Analytical Description',
            accessor: (sub: any) => (
                <p className="text-xs text-slate-500 font-medium line-clamp-1 max-w-md">
                    {sub.description || 'No descriptive metadata provided for this academic module.'}
                </p>
            ),
        },
        {
            header: 'Management',
            accessor: (sub: any) => (
                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg"
                        onClick={() => handleEditSubject(sub)}
                    >
                        <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="p-2 hover:bg-rose-50 text-rose-600 rounded-lg"
                        onClick={() => handleDeleteSubject(sub)}
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            )
        }
    ];

    return (
        <div className="space-y-8 pb-10 fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Academic Modules</h1>
                    <p className="text-slate-500 font-medium mt-1">Global catalog of learning subjects and syllabi</p>
                </div>
                <Button
                    onClick={() => setIsFormOpen(true)}
                    className="saas-button-primary shadow-lg shadow-blue-500/20"
                    leftIcon={<Plus className="w-4 h-4" />}
                >
                    Register Module
                </Button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <Card className="p-6 border-none shadow-sm flex items-center gap-4 bg-white">
                    <div className="p-3 bg-blue-50 text-primary rounded-2xl">
                        <Library className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total Catalog</p>
                        <p className="text-xl font-black text-slate-900">{subjects.length}</p>
                    </div>
                </Card>
                <Card className="p-6 border-none shadow-sm flex items-center gap-4 bg-white">
                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
                        <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Active Syllabi</p>
                        <p className="text-xl font-black text-slate-900">{subjects.length}</p>
                    </div>
                </Card>
                <Card className="p-6 border-none shadow-sm flex items-center gap-4 bg-white">
                    <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                        <Layers className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Global Categories</p>
                        <p className="text-xl font-black text-slate-900">Core</p>
                    </div>
                </Card>
            </div>

            {/* Filter Bar */}
            <Card className="p-4 border-none shadow-sm bg-slate-50/50">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="w-full md:w-1/3 relative">
                        <Input
                            placeholder="Identify module by name or nomenclature..."
                            value={searchTerm}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
                            className="pl-11 border-slate-200 bg-white"
                        />
                        <Search className="w-4 h-4 text-slate-400 absolute left-4 top-[14px]" />
                    </div>
                </div>
            </Card>

            {/* Main Table */}
            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
                <Table
                    data={subjects}
                    columns={columns}
                    keyField="id"
                    isLoading={loading}
                    emptyMessage="No academic modules identified in the global catalog."
                />
            </div>

            {/* Add Module Modal */}
            {isFormOpen && (
                <div className="fixed inset-0 bg-slate-950/20 backdrop-blur-md flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden border border-white/20 fade-in scale-in">
                        <div className="bg-slate-50/80 p-6 border-b border-slate-100 flex justify-between items-center">
                            <div>
                                <h2 className="text-xl font-black text-slate-900 tracking-tight">Module Registration</h2>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Catalog Expansion</p>
                            </div>
                            <button onClick={() => setIsFormOpen(false)} className="bg-white text-slate-400 hover:text-slate-600 p-2 rounded-xl border border-slate-200 transition-all font-black"><X className="w-5 h-5" /></button>
                        </div>
                        <form onSubmit={handleCreateSubject} className="p-8 space-y-6">
                            <Input
                                label="Module Designation"
                                value={formData.name}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="e.g. Theoretical Physics"
                                required
                            />
                            <Input
                                label="Nomenclature Code"
                                value={formData.code}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, code: e.target.value })}
                                placeholder="e.g. PHYS-204"
                                required
                            />
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Analytical Description</label>
                                <textarea
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all font-bold text-slate-700 min-h-[100px]"
                                    value={formData.description}
                                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Provide detailed module metadata..."
                                />
                            </div>
                            <div className="pt-4">
                                <Button type="submit" className="w-full saas-button-primary py-4 text-xs font-black uppercase tracking-widest shadow-xl shadow-blue-500/10">Authorize Registration</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Subject Modal */}
            <SubjectEditModal
                isOpen={isEditOpen}
                onClose={() => setIsEditOpen(false)}
                onSuccess={fetchSubjects}
                subject={selectedSubject}
            />
        </div>
    );
};

export default Subjects;
