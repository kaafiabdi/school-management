import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database';
import User from './User';

class Teacher extends Model {
    public id!: number;
    public user_id!: number;
    public qualification!: string | null;
    public phone!: string;
    public profile_picture!: string | null;
    public major_subject!: string | null;
    public address!: string;
}

Teacher.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: User,
                key: 'id',
            },
        },
        qualification: {
            type: DataTypes.STRING,
            allowNull: true, // Modified from false to true
        },
        phone: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        profile_picture: { // Added
            type: DataTypes.TEXT('long'),
            allowNull: true,
        },
        major_subject: { // Added
            type: DataTypes.STRING,
            allowNull: true,
        },
        address: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        sequelize,
        tableName: 'teachers',
    }
);

export default Teacher;
