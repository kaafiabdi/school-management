import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Button from './Button';
import Input from './Input';

interface FeeFormProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

const FeeForm: React.FC<FeeFormProps> = ({ isOpen, onClose, onSuccess }) => {
    const [mode, setMode] = useState<'student' | 'class'>('student');
    const [studentId, setStudentId] = useState('');
    const [classId, setClassId] = useState('');
    const [amount, setAmount] = useState('');
    const [type, setType] = useState('Tuition');
    const [description, setDescription] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [classes, setClasses] = useState<any[]>([]);
    const [students, setStudents] = useState<any[]>([]);

    useEffect(() => {
        if (!isOpen) return;
        const fetchClasses = async () => {
            try {
                const res = await api.get('/classes');
                setClasses(res.data || []);
            } catch (err) {
                console.error('Failed to fetch classes', err);
            }
        };
        fetchClasses();
        const fetchStudents = async () => {
            try {
                const res = await api.get('/students', { params: { limit: 200 } });
                setStudents(res.data.students || res.data || []);
            } catch (err) {
                console.error('Failed to fetch students', err);
            }
        };
        fetchStudents();
    }, [isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (mode === 'student') {
                if (!studentId) return alert('Select student ID');
                await api.post('/finance/fees', {
                    studentId: Number(studentId),
                    amount: Number(amount),
                    type,
                    description,
                    dueDate
                });
            } else {
                if (!classId) return alert('Select class');
                await api.post('/finance/fees/class', {
                    classId: Number(classId),
                    amount: Number(amount),
                    type,
                    description,
                    dueDate
                });
            }
            onSuccess();
            onClose();
        } catch (err: any) {
            console.error('Error creating fee', err);
            alert(err.response?.data?.message || 'Failed to create fee');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 overflow-y-auto max-h-[90vh]">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold">Create Invoice</h3>
                    <button onClick={onClose} className="text-slate-500">Close</button>
                </div>

                <div className="mb-4">
                    <label className="mr-3">
                        <input type="radio" checked={mode === 'student'} onChange={() => setMode('student')} /> Student
                    </label>
                    <label className="ml-3">
                        <input type="radio" checked={mode === 'class'} onChange={() => setMode('class')} /> Class
                    </label>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {mode === 'student' ? (
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Student</label>
                            <select value={studentId} onChange={(e) => setStudentId(e.target.value)} className="w-full border px-3 py-2 rounded-lg">
                                <option value="">Select student</option>
                                {students.map((s) => (
                                    <option key={s.id} value={s.id}>{s.user?.name || `#${s.id}`}</option>
                                ))}
                            </select>
                        </div>
                    ) : (
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Class</label>
                            <select value={classId} onChange={(e) => setClassId(e.target.value)} className="w-full border px-3 py-2 rounded-lg">
                                <option value="">Select class</option>
                                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                    )}

                    <Input label="Amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} required />
                    <Input label="Type" value={type} onChange={(e) => setType(e.target.value)} />
                    <Input label="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Due Date</label>
                        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full border px-3 py-2 rounded-lg" required />
                    </div>

                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                        <Button type="submit">Create</Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default FeeForm;
