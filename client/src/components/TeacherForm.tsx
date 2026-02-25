import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import api from '../services/api';
import { getImageUrl } from '../utils/getImageUrl';
import Button from './Button';
import Input from './Input';

interface TeacherFormProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    initialData?: any;
}

const TeacherForm: React.FC<TeacherFormProps> = ({ isOpen, onClose, onSuccess, initialData }) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        qualification: '',
        phone: '',
        address: '',
        major_subject: ''
    });

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (initialData) {
            setFormData({
                name: initialData.user?.name || '',
                email: initialData.user?.email || '',
                password: '',
                qualification: initialData.qualification || '',
                phone: initialData.phone || '',
                address: initialData.address || '',
                major_subject: initialData.major_subject || ''
            });
            setImagePreview(initialData.profile_picture ? getImageUrl(initialData.profile_picture) : null);
        } else {
            setFormData({
                name: '',
                email: '',
                password: '',
                qualification: '',
                phone: '',
                address: '',
                major_subject: ''
            });
            setImagePreview(null);
            setSelectedFile(null);
        }
    }, [initialData, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const data = new FormData();
            Object.entries(formData).forEach(([key, value]) => {
                data.append(key, String(value));
            });

            if (selectedFile) {
                data.append('profile_picture', selectedFile);
            }

            if (initialData) {
                await api.put(`/teachers/${initialData.id}`, data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            } else {
                await api.post('/teachers', data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }
            onSuccess();
            onClose();
        } catch (error) {
            console.error("Error saving teacher", error);
            alert("Failed to save teacher");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="flex flex-col h-full">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 sticky top-0 z-10">
                <h2 className="text-xl font-bold text-slate-800">
                    {initialData ? 'Edit Teacher' : 'Add New Teacher'}
                </h2>
                <button onClick={onClose} className="text-slate-500 hover:text-slate-700 transition-colors">
                    <X className="w-6 h-6" />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 overflow-y-auto">
                <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider mb-2">Personal Details</h3>

                    <Input
                        label="Full Name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                    />

                    <Input
                        label="Email"
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />

                    {!initialData && (
                        <Input
                            label="Password"
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    )}

                    <Input
                        label="Phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider mb-2">Professional Info</h3>

                    <Input
                        label="Qualification"
                        name="qualification"
                        value={formData.qualification}
                        onChange={handleChange}
                    />

                    <Input
                        label="Major Subject"
                        name="major_subject"
                        value={formData.major_subject}
                        onChange={handleChange}
                    />

                    <Input
                        label="Address"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        required
                    />

                    <div className="space-y-4">
                        <label className="block text-sm font-medium text-slate-700">Profile Picture</label>
                        <div className="flex items-center gap-4">
                            {imagePreview ? (
                                <img src={imagePreview} alt="Preview" className="w-20 h-20 rounded-full object-cover border-2 border-blue-500 shadow-sm" />
                            ) : (
                                <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 border-2 border-dashed border-slate-300">
                                    No Image
                                </div>
                            )}
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                className="text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-all"
                            />
                        </div>
                    </div>
                </div>

                <div className="md:col-span-2 pt-4 border-t border-slate-100 flex justify-end gap-3 mt-4">
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={onClose}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={loading}
                        isLoading={loading}
                    >
                        {initialData ? 'Update Teacher' : 'Create Teacher'}
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default TeacherForm;
