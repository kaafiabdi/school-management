import React from 'react';
import { Phone, BookOpen, GraduationCap, MapPin } from 'lucide-react';
import Card from './Card';
import { getImageUrl } from '../utils/getImageUrl';
import Button from './Button';

interface TeacherCardProps {
    teacher: any;
    onEdit: (teacher: any) => void;
}

const TeacherCard: React.FC<TeacherCardProps> = ({ teacher, onEdit }) => {
    return (
        <Card className="flex flex-col items-center hover:shadow-md transition-shadow">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center text-green-600 font-bold text-3xl mb-4 overflow-hidden mt-2">
                {teacher.profile_picture ? (
                    <img src={getImageUrl(teacher.profile_picture)} alt={teacher.user?.name} className="w-full h-full object-cover" />
                ) : (
                    <span>{teacher.user?.name?.charAt(0).toUpperCase()}</span>
                )}
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">{teacher.user?.name}</h3>
            <p className="text-sm text-slate-500 mb-4 font-medium">{teacher.major_subject} Teacher</p>

            <div className="w-full space-y-2 mb-6 border-t border-slate-100 pt-4">
                <div className="flex items-center gap-3 text-sm text-slate-600">
                    <GraduationCap className="w-4 h-4 text-slate-400" />
                    <span>{teacher.qualification || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600">
                    <Phone className="w-4 h-4 text-slate-400" />
                    <span>{teacher.phone || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <span className="truncate">{teacher.address || 'N/A'}</span>
                </div>
            </div>

            <Button
                variant="outline"
                className="w-full"
                onClick={() => onEdit(teacher)}
            >
                View Profile
            </Button>
        </Card>
    );
};

export default TeacherCard;
