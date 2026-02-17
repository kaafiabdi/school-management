import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database';
import Exam from './Exam';
import Student from './Student';

class Result extends Model {
    public id!: number;
    public marks_obtained!: number;
    public grade!: string;
    public remarks!: string;
    public exam_id!: number;
    public student_id!: number;
}

Result.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        marks_obtained: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: false,
        },
        grade: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        remarks: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        exam_id: {
            type: DataTypes.INTEGER,
            references: {
                model: Exam,
                key: 'id',
            },
        },
        student_id: {
            type: DataTypes.INTEGER,
            references: {
                model: Student,
                key: 'id',
            },
        },
    },
    {
        sequelize,
        tableName: 'results',
    }
);

export default Result;
