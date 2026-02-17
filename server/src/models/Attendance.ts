import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database';
import Student from './Student';
import Class from './Class';
import Subject from './Subject';

class Attendance extends Model {
    public id!: number;
    public date!: Date;
    public status!: 'present' | 'absent' | 'late' | 'excused';
    public remarks!: string;
    public student_id!: number;
    public class_id!: number;
    public subject_id!: number | null;
    public Student?: Student;
}

Attendance.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        date: {
            type: DataTypes.DATEONLY,
            allowNull: false,
        },
        status: {
            type: DataTypes.ENUM('present', 'absent', 'late', 'excused', 'sick'),
            allowNull: false,
        },
        remarks: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        student_id: {
            type: DataTypes.INTEGER,
            references: {
                model: Student,
                key: 'id',
            },
        },
        class_id: {
            type: DataTypes.INTEGER,
            references: {
                model: Class,
                key: 'id',
            },
        },
        subject_id: {
            type: DataTypes.INTEGER,
            allowNull: true, // Nullable if attendance is for the whole day
            references: {
                model: Subject,
                key: 'id',
            },
        },
    },
    {
        sequelize,
        tableName: 'attendances',
    }
);

export default Attendance;
