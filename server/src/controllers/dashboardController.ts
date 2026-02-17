import { Request, Response } from 'express';
import { Student, Teacher, Class, Subject, Fee, Notification, User, Attendance, Exam, Result, Payment } from '../models';
import { Op } from 'sequelize';
import sequelize from '../config/database';

export const getDashboardStats = async (req: Request, res: Response) => {
    try {
        // Basic counts
        const [studentCount, teacherCount, classCount, subjectCount] = await Promise.all([
            Student.count(),
            Teacher.count(),
            Class.count(),
            Subject.count()
        ]);

        // Financial overview with complete payment tracking
        const fees = await Fee.findAll({
            include: [
                {
                    association: 'payments'
                }
            ]
        });

        let totalRevenue = 0;
        let paidRevenue = 0;
        let pendingRevenue = 0;
        let overdueRevenue = 0;

        fees.forEach((fee: any) => {
            const feeAmount = Number(fee.amount);
            const paidAmount = fee.payments?.reduce((sum: number, payment: any) => sum + Number(payment.amount), 0) || 0;

            totalRevenue += feeAmount;
            paidRevenue += paidAmount;

            if (fee.status === 'pending') {
                pendingRevenue += feeAmount - paidAmount;
            } else if (fee.status === 'overdue') {
                overdueRevenue += feeAmount - paidAmount;
            }
        });

        // Attendance overview - last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const attendanceStats = await Attendance.findAll({
            where: {
                date: {
                    [Op.gte]: thirtyDaysAgo
                }
            },
            attributes: [
                'status',
                [sequelize.fn('COUNT', sequelize.col('status')), 'count']
            ],
            group: ['status'],
            raw: true
        });

        const attendanceOverview = {
            present: 0,
            absent: 0,
            late: 0,
            excused: 0
        };

        attendanceStats.forEach((stat: any) => {
            attendanceOverview[stat.status as keyof typeof attendanceOverview] = parseInt(stat.count);
        });

        const totalAttendanceRecords = Object.values(attendanceOverview).reduce((sum, count) => sum + count, 0);
        const attendanceRate = totalAttendanceRecords > 0
            ? ((attendanceOverview.present / totalAttendanceRecords) * 100).toFixed(2)
            : '0';

        // Exam overview - recent exams
        const recentExams = await Exam.findAll({
            limit: 5,
            order: [['date', 'DESC']],
            include: [
                {
                    association: 'subject',
                    attributes: ['id', 'name']
                },
                {
                    association: 'class',
                    attributes: ['id', 'name']
                },
                {
                    association: 'results'
                }
            ]
        });

        const examSummary = recentExams.map((exam: any) => {
            const results = exam.results || [];
            const averageMarks = results.length > 0
                ? results.reduce((sum: number, r: any) => sum + Number(r.marks_obtained), 0) / results.length
                : 0;
            const averagePercentage = (averageMarks / exam.total_marks) * 100;

            return {
                id: exam.id,
                name: exam.name,
                subject: exam.subject?.name,
                class: exam.class?.name,
                date: exam.date,
                studentsAppeared: results.length,
                averagePercentage: averagePercentage.toFixed(2)
            };
        });

        // Recent activity
        const recentActivity = await Notification.findAll({
            limit: 10,
            order: [['createdAt', 'DESC']],
            include: [{ model: User, attributes: ['name'] }]
        });

        // Class-wise student distribution
        const classDistribution = await Class.findAll({
            attributes: [
                'id',
                'name',
                [sequelize.fn('COUNT', sequelize.col('students.id')), 'studentCount']
            ],
            include: [
                {
                    association: 'students',
                    attributes: []
                }
            ],
            group: ['Class.id'],
            raw: true
        });

        res.status(200).json({
            stats: {
                students: studentCount,
                teachers: teacherCount,
                classes: classCount,
                subjects: subjectCount
            },
            financial: {
                totalRevenue,
                paidRevenue,
                pendingRevenue,
                overdueRevenue,
                collectionRate: totalRevenue > 0 ? ((paidRevenue / totalRevenue) * 100).toFixed(2) : '0'
            },
            attendance: {
                ...attendanceOverview,
                totalRecords: totalAttendanceRecords,
                attendanceRate
            },
            exams: examSummary,
            classDistribution,
            recentActivity
        });
    } catch (error: any) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ message: 'Error fetching dashboard stats', error: error.message });
    }
};

// NEW: Student-specific dashboard
export const getStudentDashboard = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const studentId = Number(id);

        const student = await Student.findByPk(studentId, {
            include: [
                {
                    association: 'user',
                    attributes: ['id', 'name', 'email']
                },
                {
                    association: 'class',
                    attributes: ['id', 'name', 'grade_level']
                }
            ]
        });

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        // Attendance stats
        const attendanceStats = await Attendance.findAll({
            where: { student_id: studentId },
            attributes: [
                'status',
                [sequelize.fn('COUNT', sequelize.col('status')), 'count']
            ],
            group: ['status'],
            raw: true
        });

        // Fee status
        const fees = await Fee.findAll({
            where: { student_id: studentId },
            include: [{ association: 'payments' }]
        });

        const feeStatus = {
            total: 0,
            paid: 0,
            pending: 0
        };

        fees.forEach((fee: any) => {
            const feeAmount = Number(fee.amount);
            const paidAmount = fee.payments?.reduce((sum: number, payment: any) => sum + Number(payment.amount), 0) || 0;
            feeStatus.total += feeAmount;
            feeStatus.paid += paidAmount;
            feeStatus.pending += feeAmount - paidAmount;
        });

        // Recent results
        const recentResults = await Result.findAll({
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
            student,
            attendanceStats,
            feeStatus,
            recentResults
        });
    } catch (error: any) {
        console.error('Error fetching student dashboard:', error);
        res.status(500).json({ message: 'Error fetching student dashboard', error: error.message });
    }
};

// NEW: Teacher-specific dashboard
export const getTeacherDashboard = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const teacherId = Number(id);

        const teacher = await Teacher.findByPk(teacherId, {
            include: [
                {
                    association: 'user',
                    attributes: ['id', 'name', 'email']
                },
                {
                    association: 'assignments',
                    include: [
                        {
                            association: 'class',
                            attributes: ['id', 'name']
                        },
                        {
                            association: 'subject',
                            attributes: ['id', 'name']
                        }
                    ]
                }
            ]
        });

        if (!teacher) {
            return res.status(404).json({ message: 'Teacher not found' });
        }

        // Get total students across all classes
        const classIds = (teacher as any).assignments?.map((a: any) => a.class_id) || [];
        const totalStudents = await Student.count({
            where: {
                class_id: {
                    [Op.in]: classIds
                }
            }
        });

        // Get upcoming exams
        const upcomingExams = await Exam.findAll({
            where: {
                class_id: {
                    [Op.in]: classIds
                },
                date: {
                    [Op.gte]: new Date()
                }
            },
            include: [
                {
                    association: 'subject',
                    attributes: ['id', 'name']
                },
                {
                    association: 'class',
                    attributes: ['id', 'name']
                }
            ],
            order: [['date', 'ASC']],
            limit: 5
        });

        res.status(200).json({
            teacher,
            totalClasses: (teacher as any).assignments?.length || 0,
            totalStudents,
            upcomingExams
        });
    } catch (error: any) {
        console.error('Error fetching teacher dashboard:', error);
        res.status(500).json({ message: 'Error fetching teacher dashboard', error: error.message });
    }
};
