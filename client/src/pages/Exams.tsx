import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import type { Exam, Result } from '../types';
import {
    FileText,
    Award,
    Calendar,
    Clock,
    CheckCircle,
    TrendingUp,
    ChevronRight,
    Search,
    BookOpen
} from 'lucide-react';
import Table from '../components/Table';
import Card from '../components/Card';
import ExamForm from '../components/ExamForm';
import ExamDetailsModal from '../components/ExamDetailsModal';

const Exams = () => {
    const { user }: any = useAuth();
    const [exams, setExams] = useState<Exam[]>([]);
    const [results, setResults] = useState<Result[]>([]);
    const [viewMode, setViewMode] = useState<'exams' | 'results'>('results');
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedExamId, setSelectedExamId] = useState<number | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                if (user?.role === 'student') {
                    setViewMode('results');
                    const res = await api.get(`/exams/student/${user.student?.id || user.id}`);
                    setResults(res.data || []);
                } else {
                    setViewMode('exams');
                    const res = await api.get('/exams');
                    setExams(res.data || []);
                }
            } catch (error) {
                console.error('Error fetching data:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [user]);

    const resultColumns = [
        {
            header: 'Subject',
            accessor: (result: Result) => (
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 text-primary rounded-lg">
                        <BookOpen className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-slate-700">{result.Exam?.Subject?.name || 'N/A'}</span>
                </div>
            )
        },
        {
            header: 'Exam Details',
            accessor: (result: Result) => (
                <div>
                    <p className="text-sm font-bold text-slate-900">{result.Exam?.name}</p>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">
                        {result.Exam?.date ? new Date(result.Exam.date).toLocaleDateString() : '-'}
                    </p>
                </div>
            )
        },
        {
            header: 'Performance',
            accessor: (result: Result) => (
                <div className="space-y-1.5 min-w-[120px]">
                    <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        <span>Score</span>
                        <span>{Math.round((result.marks_obtained / (result.Exam?.total_marks || 100)) * 100)}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-primary rounded-full"
                            style={{ width: `${(result.marks_obtained / (result.Exam?.total_marks || 100)) * 100}%` }}
                        ></div>
                    </div>
                    <p className="text-xs font-bold text-slate-700">
                        {result.marks_obtained} <span className="text-slate-400 font-medium">/ {result.Exam?.total_marks}</span>
                    </p>
                </div>
            )
        },
        {
            header: 'Grade',
            accessor: (result: Result) => {
                const colors: any = {
                    'A+': 'bg-emerald-500 shadow-emerald-500/20',
                    'A': 'bg-emerald-500 shadow-emerald-500/20',
                    'B': 'bg-blue-500 shadow-blue-500/20',
                    'C': 'bg-amber-500 shadow-amber-500/20',
                    'D': 'bg-orange-500 shadow-orange-500/20',
                    'F': 'bg-rose-500 shadow-rose-500/20'
                };
                return (
                    <div className={`w-10 h-10 flex items-center justify-center rounded-2xl text-white font-black shadow-lg ${colors[result.grade] || 'bg-slate-400'}`}>
                        {result.grade}
                    </div>
                );
            }
        },
        {
            header: 'Comment',
            accessor: (result: Result) => (
                <span className="text-xs font-medium text-slate-500 italic max-w-[150px] inline-block truncate">
                    "{result.remarks || 'No remarks provided'}"
                </span>
            )
        }
    ];

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Academic Central</h1>
                    <p className="text-slate-500 font-medium italic">Monitor exam schedules and verify grading performance</p>
                </div>

                <div className="flex bg-slate-100/50 p-1.5 rounded-2xl border border-slate-100">
                    <button
                        onClick={() => setViewMode('exams')}
                        className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${viewMode === 'exams'
                            ? 'bg-white shadow-lg shadow-blue-900/5 text-primary'
                            : 'text-slate-400 hover:text-slate-600'
                            }`}
                    >
                        Schedule
                    </button>
                    {user?.role === 'admin' && (
                        <button onClick={() => setIsFormOpen(true)} className="ml-3 px-4 py-2 rounded-lg bg-white text-sm font-bold">Create Exam</button>
                    )}
                    <button
                        onClick={() => setViewMode('results')}
                        className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${viewMode === 'results'
                            ? 'bg-white shadow-lg shadow-blue-900/5 text-primary'
                            : 'text-slate-400 hover:text-slate-600'
                            }`}
                    >
                        Results
                    </button>
                </div>
            </div>

            {viewMode === 'results' ? (
                <div className="space-y-8">
                    {/* Stats Overview */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <Card className="p-6 border-none shadow-blue-900/5 bg-gradient-to-br from-primary to-blue-700 text-white overflow-hidden relative" noPadding>
                            <div className="absolute -right-4 -top-4 opacity-10">
                                <Award className="w-32 h-32" />
                            </div>
                            <p className="text-[10px] font-black text-blue-100 uppercase tracking-widest mb-1">Overall Rank</p>
                            <h3 className="text-3xl font-black">#4 / 45</h3>
                            <p className="text-xs text-blue-100/60 mt-4 font-bold flex items-center gap-1">
                                <TrendingUp className="w-3 h-3" />
                                Top 10% of class
                            </p>
                        </Card>
                        <Card className="p-6 border-none shadow-blue-900/5" noPadding>
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl shrink-0">
                                    <CheckCircle className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">GPA Equivalent</p>
                                    <h3 className="text-3xl font-black text-slate-900">3.82</h3>
                                </div>
                            </div>
                        </Card>
                        <Card className="p-6 border-none shadow-blue-900/5" noPadding>
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-blue-50 text-primary rounded-2xl shrink-0">
                                    <FileText className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Exams Taken</p>
                                    <h3 className="text-3xl font-black text-slate-900">{results.length}</h3>
                                </div>
                            </div>
                        </Card>
                    </div>

                    <Card className="border-none shadow-blue-900/5" noPadding>
                        <div className="p-6 border-b border-slate-50 flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-black text-slate-900 tracking-tight">Grading Ledger</h2>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Official Results History</p>
                            </div>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Find subject..."
                                    className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all font-medium"
                                />
                            </div>
                        </div>
                        <Table
                            data={results}
                            columns={resultColumns}
                            keyField="id"
                            isLoading={loading}
                            emptyMessage="No academic records yet."
                        />
                    </Card>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {exams.length > 0 ? exams.map((exam: any) => (
                        <Card key={exam.id} className="hover:shadow-xl hover:scale-[1.02] transition-all duration-500 cursor-pointer group border-none shadow-blue-900/5 bg-white overflow-hidden" noPadding>
                            <div className="p-6">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="bg-gradient-to-br from-blue-500 to-blue-700 p-3.5 rounded-2xl text-white shadow-lg shadow-blue-900/20 group-hover:rotate-6 transition-transform">
                                        <FileText className="w-6 h-6" />
                                    </div>
                                    <span className="text-[10px] font-black bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-full uppercase tracking-widest border border-emerald-100">
                                        Upcoming
                                    </span>
                                </div>
                                <h3 className="font-black text-xl text-slate-900 mb-1 leading-tight">{exam.name}</h3>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">
                                    {exam.Subject?.name} • {exam.total_marks} Marks
                                </p>

                                <div className="space-y-3 pt-6 border-t border-slate-50">
                                    <div className="flex items-center text-xs font-bold text-slate-600">
                                        <Calendar className="w-4 h-4 mr-3 text-primary opacity-60" />
                                        <span>{new Date(exam.date).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex items-center text-xs font-bold text-slate-600">
                                        <Clock className="w-4 h-4 mr-3 text-primary opacity-60" />
                                        <span>{exam.time || '09:00 AM'}</span>
                                    </div>
                                </div>
                            </div>

                            <button onClick={() => setSelectedExamId(exam.id)} className="w-full flex items-center justify-center gap-2 py-4 bg-slate-50 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:bg-primary hover:text-white transition-all border-t border-slate-100">
                                View Exam Details
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </Card>
                    )) : (
                        [1, 2, 3, 4].map((i) => (
                            <Card key={i} className="opacity-60 border-none shadow-blue-900/5 bg-white overflow-hidden" noPadding>
                                <div className="p-6">
                                    <div className="w-12 h-12 bg-slate-100 rounded-2xl mb-6"></div>
                                    <div className="h-6 bg-slate-100 rounded-lg w-3/4 mb-2"></div>
                                    <div className="h-4 bg-slate-100 rounded-lg w-1/2 mb-6"></div>
                                    <div className="space-y-3 pt-6 border-t border-slate-50">
                                        <div className="h-3 bg-slate-100 rounded-lg w-1/3"></div>
                                        <div className="h-3 bg-slate-100 rounded-lg w-1/4"></div>
                                    </div>
                                </div>
                            </Card>
                        ))
                    )}
                </div>
            )}
            <ExamForm isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} onSuccess={() => { setIsFormOpen(false); window.location.reload(); }} />
            <ExamDetailsModal isOpen={!!selectedExamId} examId={selectedExamId} onClose={() => setSelectedExamId(null)} onResultsUpdated={() => { setSelectedExamId(null); window.location.reload(); }} />
        </div>
    );
};

export default Exams;
