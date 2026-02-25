import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';

const StudentProfile = () => {
    const { user } = useAuth() as any;
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await api.get('/dashboard/student/me');
                setData(res.data.student || res.data);
            } catch (err) {
                console.error('Failed to load profile', err);
            } finally {
                setLoading(false);
            }
        };
        if (user) fetchProfile();
    }, [user]);

    if (loading) return <div className="min-h-[300px] flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" /></div>;

    return (
        <div className="space-y-6 pb-10">
            <div className="flex items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center text-2xl font-black text-slate-700">
                        {user?.name?.charAt(0) || 'S'}
                    </div>
                    <div>
                        <h1 className="text-2xl font-black">{user?.name}</h1>
                        <p className="text-sm text-slate-500">{user?.email}</p>
                        <p className="text-xs mt-2 text-slate-400">Role: Student</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card title="Class Info">
                    <div>
                        <p className="font-bold">{data?.class?.name || 'N/A'}</p>
                        <p className="text-sm text-slate-500">Grade: {data?.class?.grade_level || '-'}</p>
                        <p className="text-sm mt-3">Enrolled since: {new Date(data?.createdAt || Date.now()).toLocaleDateString()}</p>
                    </div>
                </Card>

                <Card title="Contact">
                    <div>
                        <p className="font-bold">Parent / Guardian</p>
                        <p className="text-sm text-slate-500">{data?.Parent?.name || 'Not provided'}</p>
                        <p className="mt-3 font-bold">Phone</p>
                        <p className="text-sm text-slate-500">{data?.phone || 'Not provided'}</p>
                    </div>
                </Card>

                <Card title="Financials">
                    <div>
                        <p className="font-bold">Total Due</p>
                        <p className="text-2xl font-black text-rose-600">{(data?.feeStatus?.pending || 0).toFixed ? (data?.feeStatus?.pending || 0).toFixed(2) : Number(data?.feeStatus?.pending || 0).toFixed(2)}</p>
                        <p className="text-sm text-slate-500 mt-2">Paid: {Number(data?.feeStatus?.paid || 0).toFixed(2)}</p>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card title="Enrolled Subjects">
                    <div className="space-y-3">
                        {(data?.class?.classSubjects || []).length === 0 ? (
                            <p className="text-sm text-slate-400">No subjects assigned.</p>
                        ) : (
                            (data?.class?.classSubjects || []).map((cs: any) => (
                                <div key={cs.id} className="flex items-center justify-between">
                                    <div>
                                        <p className="font-bold">{cs.subject?.name}</p>
                                        <p className="text-xs text-slate-400">{cs.subject?.code}</p>
                                    </div>
                                    <div className="text-sm text-slate-600">{cs.teacher?.user?.name || 'TBA'}</div>
                                </div>
                            ))
                        )}
                    </div>
                </Card>

                <Card title="Notifications">
                    <div>
                        <p className="text-sm text-slate-400">Check the Notifications page for messages from admin and teachers.</p>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default StudentProfile;
