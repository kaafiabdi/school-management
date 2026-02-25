import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import api from '../services/api';
import { getImageUrl } from '../utils/getImageUrl';
import Button from './Button';
import Input from './Input';

interface StudentFormProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    initialData?: any;
}

const StudentForm: React.FC<StudentFormProps> = ({ isOpen, onClose, onSuccess, initialData }) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        dob: '',
        address: '',
        phone: '',
        gender: 'Male',
        emergency_contact: '',
        class_id: '',
    });

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const [loading, setLoading] = useState(false);
    const [classes, setClasses] = useState<any[]>([]);

    useEffect(() => {
        if (initialData) {
            setFormData({
                name: initialData.user?.name || '',
                email: initialData.user?.email || '',
                password: '',
                dob: initialData.dob || '',
                address: initialData.address || '',
                phone: initialData.phone || '',
                gender: initialData.gender || 'Male',
                emergency_contact: initialData.emergency_contact || '',
                class_id: initialData.class_id || '',
            });
            setImagePreview(initialData.profile_picture ? getImageUrl(initialData.profile_picture) : null);
        } else {
            setFormData({
                name: '',
                email: '',
                password: '',
                dob: '',
                address: '',
                phone: '',
                gender: 'Male',
                emergency_contact: '',
                class_id: '',
            });
            setImagePreview(null);
            setSelectedFile(null);
        }
    }, [initialData, isOpen]);

    useEffect(() => {
        const fetchClasses = async () => {
            try {
                const response = await api.get('/classes');
                setClasses(response.data);
            } catch (error) {
                console.error("Failed to fetch classes", error);
            }
        };
        if (isOpen) fetchClasses();
    }, [isOpen]);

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
                if (key === 'class_id' && (value === '' || value === '0')) {
                    data.append(key, '');
                } else {
                    data.append(key, String(value));
                }
            });

            if (selectedFile) {
                data.append('profile_picture', selectedFile);
            }

            if (initialData) {
                await api.put(`/students/${initialData.id}`, data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            } else {
                await api.post('/students', data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }
            onSuccess();
            onClose();
        } catch (error: any) {
            console.error("Error saving student:", error);
            const errorMessage = error.response?.data?.message || "Failed to save student";
            alert(`Error: ${errorMessage}`);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="flex flex-col h-full">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 sticky top-0 z-10">
                <h2 className="text-xl font-bold text-slate-800">
                    {initialData ? 'Edit Student' : 'Add New Student'}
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

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="Date of Birth"
                            type="date"
                            name="dob"
                            value={formData.dob}
                            onChange={handleChange}
                            required
                        />

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Gender</label>
                            <select
                                name="gender"
                                value={formData.gender}
                                onChange={handleChange}
                                className="block w-full rounded-lg border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm h-10"
                            >
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-blue-600 uppercase tracking-wider mb-2">Academic & Contact</h3>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Class</label>
                        <select
                            name="class_id"
                            value={formData.class_id}
                            onChange={handleChange}
                            className="block w-full rounded-lg border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm h-10"
                        >
                            <option value="">Select Class</option>
                            {classes.map((cls: any) => (
                                <option key={cls.id} value={cls.id}>{cls.name}</option>
                            ))}
                        </select>
                    </div>

                    <Input
                        label="Phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                    />

                    <Input
                        label="Emergency Contact"
                        name="emergency_contact"
                        value={formData.emergency_contact}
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
                        {initialData ? 'Update Student' : 'Create Student'}
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default StudentForm;
