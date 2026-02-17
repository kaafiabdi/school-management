import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database';

class Subject extends Model {
    public id!: number;
    public name!: string;
    public code!: string;
    public description!: string;
}

Subject.init(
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
        code: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        description: {
            type: DataTypes.STRING,
            allowNull: true,
        },
    },
    {
        sequelize,
        tableName: 'subjects',
    }
);

export default Subject;
