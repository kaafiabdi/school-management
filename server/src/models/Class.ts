import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database';

class Class extends Model {
    public id!: number;
    public name!: string;
    public grade_level!: string;
}

Class.init(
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
        grade_level: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        sequelize,
        tableName: 'classes',
    }
);

export default Class;
