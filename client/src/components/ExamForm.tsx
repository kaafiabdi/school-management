import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Button from './Button';
import Input from './Input';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

const ExamForm: React.FC<Props> = ({ isOpen, onClose, onSuccess }) => {
    const [name, setName] = useState('');
    const [date, setDate] = useState('');
    const [totalMarks, setTotalMarks] = useState('100');
    const [subjectId, setSubjectId] = useState('');
    const [classId, setClassId] = useState('');
    const [subjects, setSubjects] = useState<any[]>([]);
    const [classes, setClasses] = useState<any[]>([]);

    useEffect(() => {
        if (!isOpen) return;
        const load = async () => {
            try {
                const [sRes, cRes] = await Promise.all([api.get('/subjects'), api.get('/classes')]);
                setSubjects(sRes.data.subjects || []);
                setClasses(cRes.data || []);
            } catch (err) {
                console.error('Failed to load subjects/classes', err);
            }
        };
        load();
    }, [isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/exams', { name, date, totalMarks: Number(totalMarks), subjectId: Number(subjectId), classId: Number(classId) });
            onSuccess();
            onClose();
        } catch (err: any) {
            console.error('Failed to create exam', err);
            alert(err.response?.data?.message || 'Failed to create exam');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold">Create Exam</h3>
                    <button onClick={onClose} className="text-slate-500">Close</button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-3">
                    <Input label="Exam Name" value={name} onChange={(e) => setName(e.target.value)} required />
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full border px-3 py-2 rounded-lg" required />
                    </div>
                    <Input label="Total Marks" type="number" value={totalMarks} onChange={(e) => setTotalMarks(e.target.value)} required />
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
                        <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="w-full border px-3 py-2 rounded-lg" required>
                            <option value="">Select subject</option>
                            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Class</label>
                        <select value={classId} onChange={(e) => setClassId(e.target.value)} className="w-full border px-3 py-2 rounded-lg" required>
                            <option value="">Select class</option>
                            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div className="flex justify-end gap-2 mt-2">
                        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                        <Button type="submit">Create</Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ExamForm;
