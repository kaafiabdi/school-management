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

        console.log('Dashboard Stats Counts:', { studentCount, teacherCount, classCount, subjectCount });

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
        let attendanceOverview = { present: 0, absent: 0, late: 0, excused: 0 };
        let totalAttendanceRecords = 0;
        let attendanceRate = '0';

        try {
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

            attendanceStats.forEach((stat: any) => {
                if (stat.status in attendanceOverview) {
                    attendanceOverview[stat.status as keyof typeof attendanceOverview] = parseInt(stat.count);
                }
            });

            totalAttendanceRecords = Object.values(attendanceOverview).reduce((sum, count) => sum + count, 0);
            attendanceRate = totalAttendanceRecords > 0
                ? ((attendanceOverview.present / totalAttendanceRecords) * 100).toFixed(2)
                : '0';
        } catch (err) {
            console.error('Error fetching attendance stats:', err);
        }

        // Exam overview - recent exams
        let examSummary: any[] = [];
        try {
            const recentExams = await Exam.findAll({
                limit: 5,
                order: [['date', 'DESC']],
                include: [
                    { association: 'subject', attributes: ['name'] },
                    { association: 'class', attributes: ['name'] },
                    { association: 'results' }
                ]
            });

            examSummary = recentExams.map((exam: any) => {
                const results = exam.results || [];
                const averageMarks = results.length > 0
                    ? results.reduce((sum: number, r: any) => sum + Number(r.marks_obtained), 0) / results.length
                    : 0;
                const averagePercentage = exam.total_marks > 0 ? (averageMarks / exam.total_marks) * 100 : 0;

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
        } catch (err) {
            console.error('Error fetching exam stats:', err);
        }

        // Recent activity
        let recentActivity: any[] = [];
        try {
            recentActivity = await Notification.findAll({
                limit: 10,
                order: [['createdAt', 'DESC']],
                include: [{ model: User, attributes: ['name'] }]
            });
        } catch (err) {
            console.error('Error fetching recent activity:', err);
        }

        // Class-wise student distribution
        let classDistribution: any[] = [];
        try {
            classDistribution = await Class.findAll({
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
                group: ['Class.id', 'Class.name'],
                raw: true
            });
        } catch (err) {
            console.error('Error fetching class distribution:', err);
        }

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

// Secure: fetch dashboard for authenticated student (uses token -> req.user)
export const getMyStudentDashboard = async (req: any, res: Response) => {
    try {
        const userId = req.user?.id;
        if (!userId) return res.status(401).json({ message: 'Authentication required' });

        const studentRecord = await Student.findOne({ where: { user_id: userId } });
        if (!studentRecord) return res.status(404).json({ message: 'Student record not found for user' });

        const studentId = Number(studentRecord.id);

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

        const feeStatus = { total: 0, paid: 0, pending: 0 };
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

        res.status(200).json({ student, attendanceStats, feeStatus, recentResults });
    } catch (error: any) {
        console.error('Error fetching my student dashboard:', error);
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
