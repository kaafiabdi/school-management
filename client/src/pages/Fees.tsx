import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import type { Fee } from '../types';
import { CreditCard, Download, Search, Filter } from 'lucide-react';
import Table from '../components/Table';
import Button from '../components/Button';
import Input from '../components/Input';
import Card from '../components/Card';
import FeeForm from '../components/FeeForm';
import FeeDetailsModal from '../components/FeeDetailsModal';

const Fees = () => {
    const { user } = useAuth();
    const [fees, setFees] = useState<Fee[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedFeeId, setSelectedFeeId] = useState<number | null>(null);

    const fetchFees = async () => {
        try {
            setLoading(true);
            let response;
            if (user?.role === 'student') {
                const studentId = user.student?.id || user.id;
                response = await api.get(`/finance/fees/student/${studentId}`);
            } else {
                response = await api.get('/finance/fees');
            }
            setFees(response.data || []);
        } catch (error) {
            console.error('Error fetching fees:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFees();
    }, [user]);

    const handleOpenDetails = (feeId: number) => {
        setSelectedFeeId(feeId);
    };

    const StatusBadge = ({ status }: { status: string }) => {
        const styles = {
            paid: 'bg-emerald-100 text-emerald-700 border-emerald-200',
            overdue: 'bg-red-100 text-red-700 border-red-200',
            pending: 'bg-amber-100 text-amber-700 border-amber-200',
            partial: 'bg-blue-100 text-blue-700 border-blue-200'
        };
        const defaultStyle = 'bg-slate-100 text-slate-700 border-slate-200';

        return (
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status as keyof typeof styles] || defaultStyle}`}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
        );
    };

    const columns = (user?.role === 'student') ? [
        {
            header: 'Invoice ID',
            accessor: (fee: Fee) => <span className="font-mono text-slate-600">#INV-{fee.id}</span>
        },
        {
            header: 'Type',
            accessor: 'type'
        },
        {
            header: 'Amount',
            accessor: (fee: Fee) => <span className="font-semibold text-slate-800">${Number(fee.amount).toFixed(2)}</span>
        },
        {
            header: 'Due Date',
            accessor: (fee: Fee) => <span className="text-slate-600">{new Date(fee.due_date).toLocaleDateString()}</span>
        },
        {
            header: 'Status',
            accessor: (fee: Fee) => <StatusBadge status={fee.status} />
        },
        {
            header: 'Actions',
            accessor: (fee: Fee) => (
                <div className="flex items-center gap-2 justify-end">
                    <Button size="sm" variant="ghost" onClick={() => handleOpenDetails(fee.id)} className="h-8 text-xs">View</Button>
                </div>
            )
        }
    ] : [
        {
            header: 'Invoice ID',
            accessor: (fee: Fee) => <span className="font-mono text-slate-600">#INV-{fee.id}</span>
        },
        {
            header: 'Student',
            accessor: (fee: Fee) => (
                <div>
                    <div className="font-medium text-slate-800">Student Name</div>
                    <div className="text-xs text-slate-500">ID: {fee.student_id}</div>
                </div>
            )
        },
        {
            header: 'Type',
            accessor: 'type'
        },
        {
            header: 'Amount',
            accessor: (fee: Fee) => <span className="font-semibold text-slate-800">${Number(fee.amount).toFixed(2)}</span>
        },
        {
            header: 'Due Date',
            accessor: (fee: Fee) => <span className="text-slate-600">{new Date(fee.due_date).toLocaleDateString()}</span>
        },
        {
            header: 'Status',
            accessor: (fee: Fee) => <StatusBadge status={fee.status} />
        },
        {
            header: 'Actions',
            accessor: (fee: Fee) => (
                <div className="flex items-center gap-2 justify-end">
                    <Button size="sm" variant="ghost" onClick={() => handleOpenDetails(fee.id)} className="h-8 text-xs">View</Button>
                    <Button size="sm" variant="ghost" className="text-slate-400 hover:text-slate-600"><Download className="w-4 h-4" /></Button>
                </div>
            )
        }
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Fees & Payments</h1>
                    <p className="text-slate-500">Manage invoices and track payments</p>
                </div>
                {user?.role === 'admin' && (
                    <Button leftIcon={<CreditCard className="w-4 h-4" />} onClick={() => setIsFormOpen(true)}>
                        Create Invoice
                    </Button>
                )}
            </div>

            {/* Financial Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {user?.role === 'student' ? (
                    (() => {
                        const total = fees.reduce((acc, f) => acc + Number(f.amount || 0), 0);
                        const paid = fees.reduce((acc, f) => acc + (f.payments ? f.payments.reduce((s: number, p: any) => s + Number(p.amount || 0), 0) : (f.paid_amount ? Number(f.paid_amount) : 0)), 0);
                        const pending = Math.max(0, total - paid);
                        return (
                            <>
                                <Card className="border-none shadow-sm p-6" noPadding>
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                                            <CreditCard className="w-8 h-8" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Due</p>
                                            <h3 className="text-2xl font-black text-slate-900">${total.toFixed(2)}</h3>
                                        </div>
                                    </div>
                                </Card>
                                <Card className="border-none shadow-sm p-6" noPadding>
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                                            <Download className="w-8 h-8" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Paid</p>
                                            <h3 className="text-2xl font-black text-slate-900">${paid.toFixed(2)}</h3>
                                        </div>
                                    </div>
                                </Card>
                                <Card className="border-none shadow-sm p-6" noPadding>
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 bg-red-50 text-red-600 rounded-xl">
                                            <Filter className="w-8 h-8" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Pending</p>
                                            <h3 className="text-2xl font-black text-slate-900">${pending.toFixed(2)}</h3>
                                        </div>
                                    </div>
                                </Card>
                            </>
                        );
                    })()
                ) : (
                    <>
                        <Card className="border-none shadow-sm p-6" noPadding>
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                                    <Download className="w-8 h-8" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Collected</p>
                                    <h3 className="text-2xl font-black text-slate-900">
                                        ${fees.filter(f => f.status === 'paid').reduce((acc, curr) => acc + Number(curr.amount), 0).toFixed(2)}
                                    </h3>
                                </div>
                            </div>
                        </Card>
                        <Card className="border-none shadow-sm p-6" noPadding>
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                                    <CreditCard className="w-8 h-8" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Pending</p>
                                    <h3 className="text-2xl font-black text-slate-900">
                                        ${fees.filter(f => f.status === 'pending').reduce((acc, curr) => acc + Number(curr.amount), 0).toFixed(2)}
                                    </h3>
                                </div>
                            </div>
                        </Card>
                        <Card className="border-none shadow-sm p-6" noPadding>
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-red-50 text-red-600 rounded-xl">
                                    <Filter className="w-8 h-8" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Overdue</p>
                                    <h3 className="text-2xl font-black text-slate-900">
                                        ${fees.filter(f => f.status === 'overdue').reduce((acc, curr) => acc + Number(curr.amount), 0).toFixed(2)}
                                    </h3>
                                </div>
                            </div>
                        </Card>
                    </>
                )}
            </div>

            <Card className="p-4">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="w-full md:w-1/3 relative">
                        <Input
                            placeholder="Search by student or invoice..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                        />
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto">
                        <div className="relative">
                            <select
                                className="w-full pl-3 pr-8 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-white"
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="all">All Status</option>
                                <option value="pending">Pending</option>
                                <option value="paid">Paid</option>
                                <option value="overdue">Overdue</option>
                            </select>
                            <Filter className="w-4 h-4 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
                        </div>
                    </div>
                </div>
            </Card>

            <Table
                data={fees}
                columns={columns}
                keyField="id"
                isLoading={loading}
                emptyMessage="No fee records found."
            />
            <FeeForm isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} onSuccess={fetchFees} />
            <FeeDetailsModal isOpen={!!selectedFeeId} feeId={selectedFeeId} onClose={() => setSelectedFeeId(null)} onPaymentRecorded={fetchFees} />
        </div>
    );
};

export default Fees;
