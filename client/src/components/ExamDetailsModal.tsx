import React, { useEffect, useState } from 'react';
import api from '../services/api';
import Button from './Button';
import Input from './Input';
import { useAuth } from '../context/AuthContext';

interface Props {
    isOpen: boolean;
    examId: number | null;
    onClose: () => void;
    onResultsUpdated: () => void;
}

const ExamDetailsModal: React.FC<Props> = ({ isOpen, examId, onClose, onResultsUpdated }) => {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [marks, setMarks] = useState('');
    const [selectedStudent, setSelectedStudent] = useState<number | null>(null);
    const { user }: any = useAuth();

    useEffect(() => {
        if (!isOpen || !examId) return;
        const fetch = async () => {
            setLoading(true);
            try {
                const res = await api.get(`/exams/${examId}/students`);
                setData(res.data || null);
            } catch (err) {
                console.error('Failed to fetch exam details', err);
            } finally {
                setLoading(false);
            }
        };
        fetch();
    }, [isOpen, examId]);

    const handleRecord = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!examId || !selectedStudent) return alert('Select student and enter marks');
        try {
            await api.post('/exams/results', { examId, studentId: selectedStudent, marksObtained: Number(marks) });
            onResultsUpdated();
            setMarks('');
        } catch (err: any) {
            console.error('Failed to record result', err);
            alert(err.response?.data?.message || 'Failed');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl p-6 overflow-y-auto max-h-[90vh]">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold">Exam Details</h3>
                    <button onClick={onClose} className="text-slate-500">Close</button>
                </div>

                {loading ? <p>Loading...</p> : data ? (
                    <div className="space-y-4">
                        <h4 className="font-bold">{data.name} - {data.subject?.name}</h4>
                        <p className="text-sm text-slate-500">Class: {data.class?.name}</p>

                        <div>
                            <h5 className="font-semibold">Students</h5>
                            <div className="space-y-2 mt-2">
                                {data.students.map((s: any) => (
                                    <div key={s.id} className="flex items-center justify-between border px-3 py-2 rounded-lg">
                                        <div>
                                            <div className="font-bold">{s.user?.name}</div>
                                            <div className="text-xs text-slate-500">ID: {s.id}</div>
                                        </div>
                                        <div className="text-sm text-slate-700">{s.result ? `${s.result.marks_obtained} (${s.result.grade || '-'})` : 'No result'}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {user?.role !== 'student' ? (
                            <form onSubmit={handleRecord} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Student</label>
                                <select value={selectedStudent || ''} onChange={(e) => setSelectedStudent(Number(e.target.value))} className="w-full border px-3 py-2 rounded-lg">
                                    <option value="">Select student</option>
                                    {data.students.map((s: any) => <option key={s.id} value={s.id}>{s.user?.name}</option>)}
                                </select>
                            </div>
                            <Input label="Marks Obtained" type="number" value={marks} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMarks(e.target.value)} />
                            <div className="md:col-span-3 flex justify-end gap-2 mt-2">
                                <Button type="submit">Save Marks</Button>
                            </div>
                        </form>
                        ) : (
                            <p className="text-sm text-slate-500">You can view results here but cannot modify them.</p>
                        )}
                    </div>
                ) : <p>No data</p>}
            </div>
        </div>
    );
};

export default ExamDetailsModal;
