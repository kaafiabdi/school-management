import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Student, Teacher } from '../models'; // Ensure index.ts exports these
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey123';

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        // Validation
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        const user = await User.findOne({ where: { email } });

        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '1d' }
        );

        // Fetch full user details with profile
        const userWithProfile = await User.findByPk(user.id, {
            include: [
                { model: Student, as: 'student' },
                { model: Teacher, as: 'teacher' },
                { model: Student, as: 'Children' }
            ]
        });

        res.status(200).json({
            message: 'Login successful',
            token,
            user: userWithProfile
        });
    } catch (error: any) {
        console.error('Login error:', error);
        res.status(500).json({
            message: 'Error logging in',
            error: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
};

export const getMe = async (req: Request, res: Response) => {
    try {
        // req.user is set by auth middleware
        const userId = (req as any).user.id;
        const user = await User.findByPk(userId, {
            attributes: { exclude: ['password'] },
            include: [
                { model: Student, as: 'student' },
                { model: Teacher, as: 'teacher' },
                { model: Student, as: 'Children' }
            ]
        });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
