import { Request, Response } from 'express';
import Teacher from '../models/Teacher';
import User from '../models/User';
import ClassSubject from '../models/ClassSubject';
import Class from '../models/Class';
import Subject from '../models/Subject';
import { Op } from 'sequelize';
import sequelize from '../config/database';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

const getBaseUrl = () => process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`;

export const createTeacher = async (req: Request, res: Response) => {
    const t = await sequelize.transaction();
    try {
        const { name, email, password, qualification, phone, address, major_subject } = req.body;
        const profile_picture = (req as any).file ? `${getBaseUrl()}/uploads/${(req as any).file.filename}` : null;

        // Validation
        if (!name || !email || !password || !phone || !address) {
            await t.rollback();
            return res.status(400).json({
                message: 'Missing required fields',
                required: ['name', 'email', 'password', 'phone', 'address']
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            await t.rollback();
            return res.status(400).json({ message: 'Email already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        // 1. Create User
        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            role: 'teacher',
        }, { transaction: t });

        // 2. Create Teacher Profile
        const newTeacher = await Teacher.create({
            user_id: newUser.id,
            qualification,
            phone,
            address,
            profile_picture,
            major_subject
        }, { transaction: t });

        await t.commit();

        res.status(201).json({ message: 'Teacher created successfully', teacher: newTeacher, user: newUser });
    } catch (error: any) {
        await t.rollback();
        console.error('CRITICAL ERROR creating teacher:', error);
        res.status(500).json({
            message: 'Error creating teacher',
            error: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
};

export const getTeachers = async (req: Request, res: Response) => {
    try {
        const { search, page = 1, limit = 100 } = req.query;
        const offset = (Number(page) - 1) * Number(limit);

        const userWhereClause: any = {};
        if (search) {
            userWhereClause.name = { [Op.like]: `%${search}%` };
        }

        const { count, rows } = await Teacher.findAndCountAll({
            include: [
                {
                    association: 'user',
                    where: userWhereClause,
                    attributes: ['id', 'name', 'email']
                }
            ],
            limit: Number(limit),
            offset: Number(offset),
        });

        res.status(200).json({
            total: count,
            totalPages: Math.ceil(count / Number(limit)),
            currentPage: Number(page),
            teachers: rows
        });
    } catch (error: any) {
        console.error('ERROR fetching teachers:', error);
        res.status(500).json({ message: 'Error fetching teachers', error: error.message });
    }
};

export const getTeacherById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const teacherId = Number(id);
        const teacher = await Teacher.findByPk(teacherId, {
            include: [
                { association: 'user', attributes: ['id', 'name', 'email', 'role'] },
                {
                    association: 'assignments',
                    include: [
                        { association: 'class' },
                        { association: 'subject' }
                    ]
                }
            ]
        });

        if (!teacher) {
            return res.status(404).json({ message: 'Teacher not found' });
        }

        res.status(200).json(teacher);
    } catch (error: any) {
        res.status(500).json({ message: 'Error fetching teacher', error: error.message });
    }
};

export const updateTeacher = async (req: Request, res: Response) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;
        const teacherId = Number(id);
        const { name, email, qualification, phone, address, major_subject } = req.body;

        const teacher = await Teacher.findByPk(teacherId);
        if (!teacher) {
            return res.status(404).json({ message: 'Teacher not found' });
        }

        const user = await User.findByPk(teacher.user_id);
        if (!user) {
            return res.status(404).json({ message: 'Associated User not found' });
        }

        // Update User details
        if (name || email) {
            await user.update({ name, email }, { transaction: t });
        }

        // Update Teacher details
        const updateData: any = {
            qualification,
            phone,
            address,
            major_subject
        };

        if ((req as any).file) {
            // Delete old picture if it exists (handle stored full URL or relative path)
            if (teacher.profile_picture) {
                let storedPath = teacher.profile_picture as string;
                try {
                    if (storedPath.startsWith('http')) {
                        const u = new URL(storedPath);
                        storedPath = u.pathname;
                    }
                } catch (e) {}
                const oldPath = path.join(__dirname, '../../', storedPath);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
            updateData.profile_picture = `${getBaseUrl()}/uploads/${(req as any).file.filename}`;
        }

        await teacher.update(updateData, { transaction: t });

        await t.commit();
        res.status(200).json({ message: 'Teacher updated successfully', teacher });
    } catch (error: any) {
        await t.rollback();
        res.status(500).json({ message: 'Error updating teacher', error: error.message });
    }
};

export const deleteTeacher = async (req: Request, res: Response) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;
        const teacherId = Number(id);
        const teacher = await Teacher.findByPk(teacherId);

        if (!teacher) {
            return res.status(404).json({ message: 'Teacher not found' });
        }

        const userId = teacher.user_id;

        // Delete picture file if it exists
        if (teacher.profile_picture) {
            let storedPath = teacher.profile_picture as string;
            try {
                if (storedPath.startsWith('http')) {
                    const u = new URL(storedPath);
                    storedPath = u.pathname;
                }
            } catch (e) {}
            const picPath = path.join(__dirname, '../../', storedPath);
            if (fs.existsSync(picPath)) fs.unlinkSync(picPath);
        }

        // Delete Teacher profile first
        await teacher.destroy({ transaction: t });

        // Delete User account
        await User.destroy({ where: { id: userId }, transaction: t });

        await t.commit();
        res.status(200).json({ message: 'Teacher deleted successfully' });
    } catch (error: any) {
        await t.rollback();
        res.status(500).json({ message: 'Error deleting teacher', error: error.message });
    }
};
