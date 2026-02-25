import React from 'react';
import { User, Phone, MapPin } from 'lucide-react';
import Card from './Card';
import { getImageUrl } from '../utils/getImageUrl';
import Button from './Button';

interface StudentCardProps {
    student: any;
    onEdit: (student: any) => void;
}

const StudentCard: React.FC<StudentCardProps> = ({ student, onEdit }) => {
    return (
        <Card className="flex flex-col items-center hover:shadow-md transition-shadow">
            <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-3xl mb-4 overflow-hidden mt-2">
                {student.profile_picture ? (
                    <img src={getImageUrl(student.profile_picture)} alt={student.user?.name} className="w-full h-full object-cover" />
                ) : (
                    <span>{student.user?.name?.charAt(0).toUpperCase()}</span>
                )}
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">{student.user?.name}</h3>
            <p className="text-sm text-slate-500 mb-4 font-medium">{student.class?.name || 'No Class'}</p>

            <div className="w-full space-y-2 mb-6 border-t border-slate-100 pt-4">
                <div className="flex items-center gap-3 text-sm text-slate-600">
                    <User className="w-4 h-4 text-slate-400" />
                    <span>ID: #{student.id}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600">
                    <Phone className="w-4 h-4 text-slate-400" />
                    <span>{student.phone || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <span className="truncate">{student.address || 'N/A'}</span>
                </div>
            </div>

            <Button
                variant="outline"
                className="w-full"
                onClick={() => onEdit(student)}
            >
                View Profile
            </Button>
        </Card>
    );
};

export default StudentCard;
