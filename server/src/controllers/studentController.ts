import { Request, Response } from 'express';
import { Student, User, Class } from '../models';
import { Op } from 'sequelize';
import sequelize from '../config/database';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

const getBaseUrl = () => process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`;

export const createStudent = async (req: Request, res: Response) => {
    const t = await sequelize.transaction();
    try {
        const { name, email, password, dob, address, phone, parent_id, class_id, gender, emergency_contact } = req.body;
        const profile_picture = (req as any).file ? `${getBaseUrl()}/uploads/${(req as any).file.filename}` : null;

        // Validation
        if (!name || !email || !password || !dob || !address || !phone || !gender) {
            await t.rollback();
            console.warn('Student creation failed: Missing required fields', { name, email, dob, address, phone, gender });
            return res.status(400).json({
                message: 'Missing required fields',
                required: ['name', 'email', 'password', 'dob', 'address', 'phone', 'gender']
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            await t.rollback();
            console.warn(`Student creation failed: Email ${email} already exists`);
            return res.status(400).json({ message: 'Email already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        // 1. Create User
        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            role: 'student',
        }, { transaction: t });

        // Data cleaning: Convert 0 or empty string to null for optional references
        const cleanedClassId = (class_id === '' || class_id === 0) ? null : class_id;
        const cleanedParentId = (parent_id === '' || parent_id === 0) ? null : parent_id;

        // 2. Create Student Profile
        const newStudent = await Student.create({
            user_id: newUser.id,
            dob,
            address,
            phone,
            parent_id: cleanedParentId,
            class_id: cleanedClassId,
            profile_picture,
            gender,
            emergency_contact
        }, { transaction: t });

        await t.commit();

        res.status(201).json({ message: 'Student created successfully', student: newStudent, user: newUser });
    } catch (error: any) {
        await t.rollback();
        console.error('CRITICAL ERROR creating student:', error);
        res.status(500).json({
            message: 'Error creating student',
            error: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
};

export const getStudents = async (req: Request, res: Response) => {
    try {
        const { search, class_id, page = 1, limit = 10 } = req.query;
        const offset = (Number(page) - 1) * Number(limit);

        const whereClause: any = {};

        if (class_id) {
            whereClause.class_id = class_id;
        }

        const userWhereClause: any = {};
        if (search) {
            userWhereClause.name = { [Op.like]: `%${search}%` };
        }

        const { count, rows } = await Student.findAndCountAll({
            where: whereClause,
            include: [
                {
                    model: User,
                    as: 'user', // Ensure association alias matches
                    where: userWhereClause,
                    attributes: ['id', 'name', 'email']
                },
                {
                    model: Class,
                    as: 'class', // Ensure association alias matches
                    attributes: ['id', 'name', 'grade_level']
                }
            ],
            limit: Number(limit),
            offset: Number(offset),
        });

        res.status(200).json({
            total: count,
            totalPages: Math.ceil(count / Number(limit)),
            currentPage: Number(page),
            students: rows
        });
    } catch (error: any) {
        res.status(500).json({ message: 'Error fetching students', error: error.message });
    }
};

export const getStudentById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const studentId = Number(id);

        const student = await Student.findByPk(studentId, {
            include: [
                {
                    model: User,
                    as: 'user',
                    attributes: ['id', 'name', 'email', 'role']
                },
                {
                    model: Class,
                    as: 'class',
                    attributes: ['id', 'name', 'grade_level'],
                    include: [
                        {
                            association: 'classSubjects',
                            include: [
                                {
                                    association: 'subject',
                                    attributes: ['id', 'name', 'code']
                                },
                                {
                                    association: 'teacher',
                                    include: [
                                        {
                                            association: 'user',
                                            attributes: ['id', 'name']
                                        }
                                    ]
                                }
                            ]
                        },
                        {
                            association: 'timetables',
                            include: [
                                {
                                    association: 'subject',
                                    attributes: ['id', 'name']
                                },
                                {
                                    association: 'teacher',
                                    include: [
                                        {
                                            association: 'user',
                                            attributes: ['id', 'name']
                                        }
                                    ]
                                }
                            ]
                        }
                    ]
                }
            ]
        });

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        // Get attendance statistics
        const attendanceStats = await sequelize.models.Attendance.findAll({
            where: { student_id: studentId },
            attributes: [
                'status',
                [sequelize.fn('COUNT', sequelize.col('status')), 'count']
            ],
            group: ['status'],
            raw: true
        });

        // Get fee status
        const fees = await sequelize.models.Fee.findAll({
            where: { student_id: studentId },
            include: [
                {
                    association: 'payments'
                }
            ]
        });

        const feeStatus = {
            total: fees.reduce((sum: number, fee: any) => sum + Number(fee.amount), 0),
            paid: 0,
            pending: 0
        };

        fees.forEach((fee: any) => {
            const paidAmount = fee.payments?.reduce((sum: number, payment: any) => sum + Number(payment.amount), 0) || 0;
            feeStatus.paid += paidAmount;
            if (fee.status === 'pending' || fee.status === 'overdue') {
                feeStatus.pending += Number(fee.amount) - paidAmount;
            }
        });

        // Get recent exam results
        const recentResults = await sequelize.models.Result.findAll({
            where: { student_id: studentId },
            include: [
                {
                    association: 'exam',
                    include: [
                        {
                            association: 'subject',
                            attributes: ['id', 'name']
                        }
                    ]
                }
            ],
            order: [['createdAt', 'DESC']],
            limit: 5
        });

        res.status(200).json({
            ...student.toJSON(),
            attendanceStats,
            feeStatus,
            recentResults
        });
    } catch (error: any) {
        console.error('Error fetching student:', error);
        res.status(500).json({ message: 'Error fetching student', error: error.message });
    }
};

export const updateStudent = async (req: Request, res: Response) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;
        const studentId = Number(id);
        const { name, email, dob, address, phone, class_id, gender, emergency_contact } = req.body;

        const student = await Student.findByPk(studentId);
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        const user = await User.findByPk(student.user_id);
        if (!user) {
            return res.status(404).json({ message: 'Associated User not found' });
        }

        // Update User details
        if (name || email) {
            await user.update({ name, email }, { transaction: t });
        }

        // Update Student details
        const updateData: any = {
            dob,
            address,
            phone,
            class_id,
            gender,
            emergency_contact
        };

        if ((req as any).file) {
            // Delete old picture if it exists (handle stored full URL or relative path)
            if (student.profile_picture) {
                let storedPath = student.profile_picture as string;
                try {
                    if (storedPath.startsWith('http')) {
                        const u = new URL(storedPath);
                        storedPath = u.pathname; // e.g. /uploads/filename
                    }
                } catch (e) {
                    // ignore and use storedPath as-is
                }
                const oldPath = path.join(__dirname, '../../', storedPath);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
            updateData.profile_picture = `${getBaseUrl()}/uploads/${(req as any).file.filename}`;
        }

        await student.update(updateData, { transaction: t });

        await t.commit();
        res.status(200).json({ message: 'Student updated successfully', student });
    } catch (error: any) {
        await t.rollback();
        res.status(500).json({ message: 'Error updating student', error: error.message });
    }
};

export const deleteStudent = async (req: Request, res: Response) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;
        const studentId = Number(id);
        const student = await Student.findByPk(studentId);

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        const userId = student.user_id;

        // Delete picture file if it exists
        if (student.profile_picture) {
            let storedPath = student.profile_picture as string;
            try {
                if (storedPath.startsWith('http')) {
                    const u = new URL(storedPath);
                    storedPath = u.pathname;
                }
            } catch (e) {}
            const picPath = path.join(__dirname, '../../', storedPath);
            if (fs.existsSync(picPath)) fs.unlinkSync(picPath);
        }

        // Delete Student profile first
        await student.destroy({ transaction: t });

        // Delete User account
        await User.destroy({ where: { id: userId }, transaction: t });

        await t.commit();
        res.status(200).json({ message: 'Student deleted successfully' });
    } catch (error: any) {
        await t.rollback();
        res.status(500).json({ message: 'Error deleting student', error: error.message });
    }
};

export const getStudentsByClass = async (req: Request, res: Response) => {
    try {
        const { classId } = req.params;
        const students = await Student.findAll({
            where: { class_id: classId },
            include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }]
        });
        res.status(200).json(students);
    } catch (error: any) {
        res.status(500).json({ message: 'Error fetching students by class', error: error.message });
    }
};
