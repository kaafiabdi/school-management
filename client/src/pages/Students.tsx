import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, LayoutGrid, List as ListIcon, Trash2, Edit } from 'lucide-react';
import api from '../services/api';
import { getImageUrl } from '../utils/getImageUrl';
import StudentCard from '../components/StudentCard';
import StudentForm from '../components/StudentForm';
import Table from '../components/Table';
import Button from '../components/Button';
import Input from '../components/Input';
import Card from '../components/Card';

const Students = () => {
    const [students, setStudents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState<'list' | 'card'>('list');
    const [searchTerm, setSearchTerm] = useState('');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState<any>(null);

    const fetchStudents = async () => {
        try {
            setLoading(true);
            const response = await api.get('/students', {
                params: { search: searchTerm }
            });
            setStudents(response.data.students || []);
        } catch (error) {
            console.error("Failed to fetch students", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchStudents();
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    const handleEdit = (student: any) => {
        setSelectedStudent(student);
        setIsFormOpen(true);
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this student?')) {
            try {
                await api.delete(`/students/${id}`);
                fetchStudents();
            } catch (error) {
                console.error("Failed to delete student", error);
            }
        }
    };

    const handleFormSuccess = () => {
        fetchStudents();
        setIsFormOpen(false);
        setSelectedStudent(null);
    };

    const handleFormClose = () => {
        setIsFormOpen(false);
        setSelectedStudent(null);
    };

    const columns = [
        {
            header: 'Name',
            accessor: (student: any) => (
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold overflow-hidden">
                        {student.profile_picture ? (
                            <img src={getImageUrl(student.profile_picture)} alt={student.name} className="w-full h-full object-cover" />
                        ) : (
                            <span>{student.user?.name?.charAt(0).toUpperCase() || 'S'}</span>
                        )}
                    </div>
                    <div>
                        <div className="font-semibold text-slate-900">{student.user?.name}</div>
                        <div className="text-sm text-slate-500">{student.user?.email}</div>
                    </div>
                </div>
            )
        },
        {
            header: 'Class',
            accessor: (student: any) => <span className="text-slate-700">{student.class?.name || 'N/A'}</span>
        },
        {
            header: 'Roll No',
            accessor: (student: any) => <span className="text-slate-600">#{student.id}</span>
        },
        {
            header: 'Phone',
            accessor: 'phone'
        },
        {
            header: 'Actions',
            accessor: (student: any) => (
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleEdit(student); }}>
                        <Edit className="w-4 h-4 text-blue-600" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleDelete(student.id); }}>
                        <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                </div>
            )
        }
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Students</h1>
                    <p className="text-slate-500">Manage student records</p>
                </div>
                <Button onClick={() => setIsFormOpen(true)} leftIcon={<Plus className="w-4 h-4" />}>
                    Add Student
                </Button>
            </div>

            <Card className="p-4">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="w-full md:w-1/3 relative">
                        <Input
                            placeholder="Search students..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                        />
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto">
                        <Button variant="outline" leftIcon={<Filter className="w-4 h-4" />}>
                            Filter
                        </Button>
                        <div className="h-8 w-px bg-slate-200 mx-1"></div>
                        <div className="flex bg-slate-100 p-1 rounded-lg">
                            <button
                                onClick={() => setViewMode('list')}
                                className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                <ListIcon className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setViewMode('card')}
                                className={`p-1.5 rounded-md transition-all ${viewMode === 'card' ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                <LayoutGrid className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </Card>

            {viewMode === 'list' ? (
                <Table
                    data={students}
                    columns={columns}
                    keyField="id"
                    isLoading={loading}
                    emptyMessage="No students found. Try adjusting your search."
                    onRowClick={(student) => handleEdit(student)}
                />
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {loading ? (
                        <p className="col-span-full text-center py-8 text-slate-500">Loading...</p>
                    ) : students.length > 0 ? (
                        students.map((student) => (
                            <StudentCard key={student.id} student={student} onEdit={handleEdit} />
                        ))
                    ) : (
                        <p className="col-span-full text-center py-8 text-slate-500">No students found.</p>
                    )}
                </div>
            )}

            {isFormOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <StudentForm
                            isOpen={isFormOpen}
                            onClose={handleFormClose}
                            onSuccess={handleFormSuccess}
                            initialData={selectedStudent}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default Students;
