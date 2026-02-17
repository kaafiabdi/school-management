import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database';
import Fee from './Fee';

class Payment extends Model {
    public id!: number;
    public amount!: number;
    public date!: Date;
    public method!: 'cash' | 'card' | 'transfer';
    public transaction_id!: string;
    public fee_id!: number;
}

Payment.init(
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
        date: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        },
        method: {
            type: DataTypes.ENUM('cash', 'card', 'transfer'),
            allowNull: false,
        },
        transaction_id: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        fee_id: {
            type: DataTypes.INTEGER,
            references: {
                model: Fee,
                key: 'id',
            },
        },
    },
    {
        sequelize,
        tableName: 'payments',
    }
);

export default Payment;
