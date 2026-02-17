import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database';
import Class from './Class';
import Subject from './Subject';
import Teacher from './Teacher';

class Timetable extends Model {
    public id!: number;
    public day_of_week!: string;
    public start_time!: string;
    public end_time!: string;
    public room_number!: string;
    public class_id!: number;
    public subject_id!: number;
    public teacher_id!: number;
}

Timetable.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        day_of_week: {
            type: DataTypes.ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'),
            allowNull: false,
        },
        start_time: {
            type: DataTypes.TIME,
            allowNull: false,
        },
        end_time: {
            type: DataTypes.TIME,
            allowNull: false,
        },
        room_number: {
            type: DataTypes.STRING,
            allowNull: false,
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
        tableName: 'timetables',
    }
);

export default Timetable;
