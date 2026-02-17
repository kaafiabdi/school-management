import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import api from '../services/api';
import Button from './Button';
import Input from './Input';

interface SubjectEditModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    subject: any;
}

const SubjectEditModal: React.FC<SubjectEditModalProps> = ({ isOpen, onClose, onSuccess, subject }) => {
    const [formData, setFormData] = useState({ name: '', code: '', description: '' });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (subject) {
            setFormData({
                name: subject.name || '',
                code: subject.code || '',
                description: subject.description || ''
            });
        }
    }, [subject]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.put(`/subjects/${subject.id}`, formData);
            onSuccess();
            onClose();
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to update subject');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-slate-950/20 backdrop-blur-md flex items-center justify-center z-[100] p-4">
            <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden border border-white/20 fade-in scale-in">
                <div className="bg-slate-50/80 p-6 border-b border-slate-100 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-black text-slate-900 tracking-tight">Edit Module</h2>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Update Academic Module</p>
                    </div>
                    <button onClick={onClose} className="bg-white text-slate-400 hover:text-slate-600 p-2 rounded-xl border border-slate-200 transition-all font-black">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="p-8 space-y-6">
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
                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full saas-button-primary py-4 text-xs font-black uppercase tracking-widest shadow-xl shadow-blue-500/10"
                        >
                            {loading ? 'Updating...' : 'Update Module'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SubjectEditModal;
