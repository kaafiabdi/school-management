import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database';
import User from './User';

// We need to import Class to use it in references, but circular dependency might be an issue if we import it directly here for the model definition.
// Sequelize handles string references well for associations, but for the column definition we might need to be careful.
// For now, we will define the column and let index.ts handle the association.

class Student extends Model {
    public id!: number;
    public user_id!: number;
    public dob!: Date;
    public address!: string;
    public phone!: string;
    public parent_id!: number | null;
    public class_id!: number | null;
    public profile_picture!: string | null;
    public gender!: 'Male' | 'Female' | 'Other';
    public emergency_contact!: string | null;
    public user?: User;
}

Student.init(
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
                model: 'users', // Use table name to avoid circular dependency issues
                key: 'id',
            },
        },
        dob: {
            type: DataTypes.DATEONLY,
            allowNull: false,
        },
        address: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        phone: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        parent_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'users',
                key: 'id',
            },
        },
        class_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'classes',
                key: 'id',
            },
        },
        profile_picture: {
            type: DataTypes.TEXT('long'),
            allowNull: true,
        },
        gender: {
            type: DataTypes.ENUM('Male', 'Female', 'Other'),
            allowNull: false,
            defaultValue: 'Male',
        },
        emergency_contact: {
            type: DataTypes.STRING,
            allowNull: true,
        },
    },
    {
        sequelize,
        tableName: 'students',
    }
);

export default Student;
