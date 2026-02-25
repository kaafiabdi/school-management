import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database';
import Subject from './Subject';
import Class from './Class';

class Exam extends Model {
    public id!: number;
    public name!: string;
    public date!: Date;
    public total_marks!: number;
    public subject_id!: number;
    public class_id!: number;
    public is_published!: boolean;
}

Exam.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        date: {
            type: DataTypes.DATEONLY,
            allowNull: false,
        },
        total_marks: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        subject_id: {
            type: DataTypes.INTEGER,
            references: {
                model: Subject,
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
        is_published: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
    },
    {
        sequelize,
        tableName: 'exams',
    }
);

export default Exam;
