import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { connectDB } from './config/database';
import sequelize from './config/database';
import './models'; // Import all models and associations

import userRoutes from './routes/userRoutes';
import authRoutes from './routes/authRoutes';
import studentRoutes from './routes/studentRoutes';
import teacherRoutes from './routes/teacherRoutes';
import classRoutes from './routes/classRoutes';
import attendanceRoutes from './routes/attendanceRoutes';
import financeRoutes from './routes/financeRoutes';
import examRoutes from './routes/examRoutes';
import timetableRoutes from './routes/timetableRoutes';
import notificationRoutes from './routes/notificationRoutes';
import subjectRoutes from './routes/subjectRoutes';
import dashboardRoutes from './routes/dashboardRoutes';


dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Static uploads folder
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes); // Admin user management
app.use('/api/students', studentRoutes); // Student profiles
app.use('/api/teachers', teacherRoutes); // Teacher profiles
app.use('/api/classes', classRoutes); // Classes & Subjects
app.use('/api/subjects', subjectRoutes); // Subjects
app.use('/api/attendance', attendanceRoutes); // Attendance marking & viewing
app.use('/api/finance', financeRoutes); // Fees & Payments
app.use('/api/exams', examRoutes); // Exams & Results
app.use('/api/timetable', timetableRoutes); // Scheduling
app.use('/api/notifications', notificationRoutes); // Alerts
app.use('/api/dashboard', dashboardRoutes); // Dashboard stats


app.get('/', (req, res) => {
    res.send('School Management System API is running');
});

const seedAdmin = async () => {
    try {
        const { User } = await import('./models');
        const bcrypt = await import('bcryptjs');
        const adminExists = await User.findOne({ where: { email: 'admin@school.com' } });
        if (!adminExists) {
            const hashedPassword = await bcrypt.hash('adminpassword', 10);
            await User.create({
                name: 'Admin User',
                email: 'admin@school.com',
                password: hashedPassword,
                role: 'admin'
            });
            console.log('Admin user seeded successfully.');
        }
    } catch (error) {
        console.error('Error seeding admin:', error);
    }
};

const startServer = async () => {
    await connectDB();
    // Avoid automatic schema alterations during dev to prevent ALTER errors
    // Use plain sync() to create missing tables without altering existing ones
    await sequelize.sync();
    await seedAdmin();
    const server = app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });

    // Graceful shutdown
    const shutdown = async () => {
        console.log('Shutting down server...');

        // Force exit after a timeout if cleanup hangs
        setTimeout(() => {
            console.error('Forced shutdown due to timeout');
            process.exit(1);
        }, 2000);

        server.close(async () => {
            await sequelize.close();
            console.log('Database connection closed and port released.');
            process.exit(0);
        });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
    process.on('SIGUSR2', shutdown); // Added for nodemon restarts
};

startServer();
