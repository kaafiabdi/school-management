import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database';
import Class from './Class';
import Subject from './Subject';
import Teacher from './Teacher';

class ClassSubject extends Model {
    public id!: number;
    public class_id!: number;
    public subject_id!: number;
    public teacher_id!: number;
}

ClassSubject.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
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
            references: {
                model: Subject,
                key: 'id',
            },
        },
        teacher_id: {
            type: DataTypes.INTEGER,
            references: {
                model: Teacher,
                key: 'id',
            },
        },
    },
    {
        sequelize,
        tableName: 'class_subjects',
    }
);

export default ClassSubject;
