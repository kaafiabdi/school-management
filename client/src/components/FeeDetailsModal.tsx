import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Button from './Button';
import Input from './Input';
import { useAuth } from '../context/AuthContext';

interface Props {
    isOpen: boolean;
    feeId: number | null;
    onClose: () => void;
    onPaymentRecorded: () => void;
}

const FeeDetailsModal: React.FC<Props> = ({ isOpen, feeId, onClose, onPaymentRecorded }) => {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [amount, setAmount] = useState('');
    const [method, setMethod] = useState<'cash'|'card'|'transfer'>('cash');
    const [transactionId, setTransactionId] = useState('');
    const { user }: any = useAuth();

    useEffect(() => {
        if (!isOpen || !feeId) return;
        const fetch = async () => {
            setLoading(true);
            try {
                const res = await api.get(`/finance/fees/${feeId}`);
                setData(res.data);
            } catch (err) {
                console.error('Failed to fetch fee', err);
            } finally {
                setLoading(false);
            }
        };
        fetch();
    }, [isOpen, feeId]);

    const handleRecordPayment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!feeId) return;
        try {
            await api.post('/finance/payments', {
                feeId,
                amount: Number(amount),
                method,
                transactionId
            });
            onPaymentRecorded();
            setAmount(''); setTransactionId('');
        } catch (err: any) {
            console.error('Failed to record payment', err);
            alert(err.response?.data?.message || 'Failed to record payment');
        }
    };

    const handlePrintReceipt = () => {
        if (!data) return;
        const receiptHtml = `
            <html>
            <head><title>Receipt</title></head>
            <body>
                <h2>Receipt - INV-${data.fee.id}</h2>
                <p>Student: ${data.fee.student?.user?.name || data.fee.student_id}</p>
                <p>Amount: ${data.fee.amount}</p>
                <p>Paid: ${data.paidAmount}</p>
                <p>Pending: ${data.pending}</p>
                <p>Type: ${data.fee.type}</p>
                <p>Date: ${new Date().toLocaleString()}</p>
            </body>
            </html>
        `;
        const w = window.open('', '_blank');
        if (w) {
            w.document.write(receiptHtml);
            w.document.close();
            w.print();
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl p-6 overflow-y-auto max-h-[90vh]">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold">Invoice Details</h3>
                    <button onClick={onClose} className="text-slate-500">Close</button>
                </div>

                {loading ? (
                    <p>Loading...</p>
                ) : data ? (
                    <div className="space-y-4">
                        <div className="flex justify-between items-start">
                            <div>
                                <h4 className="font-bold">INV-{data.fee.id}</h4>
                                <p className="text-sm text-slate-600">{data.fee.type} - {data.fee.description}</p>
                                <p className="text-sm text-slate-500">Student: {data.fee.student?.user?.name || data.fee.student_id}</p>
                            </div>
                            <div className="text-right">
                                <p className="font-black text-xl">${Number(data.fee.amount).toFixed(2)}</p>
                                <p className="text-sm text-slate-500">Pending: ${Number(data.pending).toFixed(2)}</p>
                            </div>
                        </div>

                        <div>
                            <h5 className="font-semibold">Payments</h5>
                            <div className="space-y-2 mt-2">
                                {data.fee.payments && data.fee.payments.length > 0 ? data.fee.payments.map((p: any) => (
                                    <div key={p.id} className="flex justify-between border px-3 py-2 rounded-lg">
                                        <div>
                                            <div className="font-bold">${Number(p.amount).toFixed(2)}</div>
                                            <div className="text-xs text-slate-500">{new Date(p.date).toLocaleString()}</div>
                                        </div>
                                        <div className="text-xs text-slate-500">{p.method} {p.transaction_id ? ` - ${p.transaction_id}` : ''}</div>
                                    </div>
                                )) : <p className="text-sm text-slate-500">No payments recorded.</p>}
                            </div>
                        </div>

                        {user?.role !== 'student' ? (
                            <form onSubmit={handleRecordPayment} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                                <Input label="Amount" type="number" value={amount} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAmount(e.target.value)} required />
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Method</label>
                                    <select value={method} onChange={(e) => setMethod(e.target.value as any)} className="w-full border px-3 py-2 rounded-lg">
                                        <option value="cash">Cash</option>
                                        <option value="card">Card</option>
                                        <option value="transfer">Transfer</option>
                                    </select>
                                </div>
                                <Input label="Transaction ID (optional)" value={transactionId} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTransactionId(e.target.value)} />

                                <div className="md:col-span-3 flex justify-end gap-2 mt-2">
                                    <Button type="button" variant="secondary" onClick={handlePrintReceipt}>Print Receipt</Button>
                                    <Button type="submit">Record Payment</Button>
                                </div>
                            </form>
                        ) : (
                            <div className="text-sm text-slate-500">Payments are view-only for students. Contact administration to record payments.</div>
                        )}
                    </div>
                ) : (
                    <p className="text-sm text-slate-500">No data</p>
                )}
            </div>
        </div>
    );
};

export default FeeDetailsModal;
