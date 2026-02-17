import { Request, Response } from 'express';
import User from '../models/User';
import Student from '../models/Student';
import Teacher from '../models/Teacher';

import bcrypt from 'bcryptjs';
import sequelize from '../config/database';

export const createUser = async (req: Request, res: Response) => {
    const t = await sequelize.transaction();
    try {
        const { name, email, password, role, ...additionalData } = req.body;

        // Validation
        if (!name || !email || !password || !role) {
            await t.rollback();
            return res.status(400).json({
                message: 'Missing required fields',
                required: ['name', 'email', 'password', 'role']
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            await t.rollback();
            return res.status(400).json({ message: 'Email already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            role
        }, { transaction: t });

        if (role === 'student') {
            // Clean class_id
            const cleanedData = {
                ...additionalData,
                class_id: (additionalData.class_id === '' || additionalData.class_id === 0) ? null : additionalData.class_id,
                parent_id: (additionalData.parent_id === '' || additionalData.parent_id === 0) ? null : additionalData.parent_id
            };
            await Student.create({
                user_id: newUser.id,
                ...cleanedData,
            }, { transaction: t });
        } else if (role === 'teacher') {
            await Teacher.create({
                user_id: newUser.id,
                ...additionalData,
            }, { transaction: t });
        }

        await t.commit();
        res.status(201).json({ message: 'User created successfully', user: newUser });
    } catch (error: any) {
        await t.rollback();
        console.error('CRITICAL ERROR creating user:', error);
        res.status(500).json({
            message: 'Error creating user',
            error: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
};

export const getUsers = async (req: Request, res: Response) => {
    try {
        const users = await User.findAll({
            include: [
                { model: Student, required: false },
                { model: Teacher, required: false },
            ],
        });
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching users', error });
    }
};

export const getStudents = async (req: Request, res: Response) => {
    try {
        const students = await Student.findAll({
            include: [{ model: User, attributes: ['name', 'email'] }],
        });
        res.status(200).json(students);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching students', error });
    }
};

export const getTeachers = async (req: Request, res: Response) => {
    try {
        const teachers = await Teacher.findAll({
            include: [{ model: User, attributes: ['name', 'email'] }],
        });
        res.status(200).json(teachers);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching teachers', error });
    }
};
