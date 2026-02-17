import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database';
import Student from './Student';

class Fee extends Model {
    public id!: number;
    public amount!: number;
    public due_date!: Date;
    public status!: 'paid' | 'pending' | 'overdue';
    public type!: string;
    public description!: string;
    public student_id!: number;
}

Fee.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        due_date: {
            type: DataTypes.DATEONLY,
            allowNull: false,
        },
        status: {
            type: DataTypes.ENUM('paid', 'pending', 'overdue'),
            allowNull: false,
            defaultValue: 'pending',
        },
        type: {
            type: DataTypes.STRING,
            allowNull: false, // e.g., 'Tuition', 'Transport', 'Library'
        },
        description: {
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
    },
    {
        sequelize,
        tableName: 'fees',
    }
);

export default Fee;
