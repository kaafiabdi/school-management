import { Request, Response } from 'express';
import Attendance from '../models/Attendance';
import Student from '../models/Student';
import User from '../models/User';
import { Op } from 'sequelize';
import sequelize from '../config/database';

const checkConsecutiveAbsences = async (studentId: number, classId: any) => {
    try {
        const records = await Attendance.findAll({
            where: { student_id: studentId, class_id: classId },
            order: [['date', 'DESC']],
            limit: 5
        });

        let count = 0;
        for (const record of records) {
            if (record.status === 'absent') count++;
            else break;
        }
        return count;
    } catch (error) {
        console.error('Error checking consecutive absences:', error);
        return 0;
    }
};

export const markAttendance = async (req: Request, res: Response) => {
    const t = await sequelize.transaction();
    try {
        const { classId, date, subjectId, records } = req.body;

        if (!classId || !date || !records || !Array.isArray(records)) {
            return res.status(400).json({ message: 'Invalid request data' });
        }

        const Notification = (await import('../models/Notification')).default;

        for (const record of records) {
            const { studentId, status, remarks } = record;

            const whereClause: any = {
                student_id: studentId,
                date: date,
                class_id: classId,
                subject_id: subjectId || null
            };

            const existingRecord = await Attendance.findOne({ where: whereClause, transaction: t });

            if (existingRecord) {
                await existingRecord.update({ status, remarks }, { transaction: t });
            } else {
                await Attendance.create({
                    student_id: studentId,
                    class_id: classId,
                    subject_id: subjectId || null,
                    date,
                    status,
                    remarks
                }, { transaction: t });
            }

            if (status === 'absent') {
                const student = await Student.findByPk(studentId, {
                    transaction: t,
                    include: [{ model: User, as: 'user', attributes: ['name', 'id'] }]
                });

                if (student) {
                    // 1. Basic Absence Notification
                    await Notification.create({
                        message: `Absence Alert: ${student.user?.name} was absent on ${date}.`,
                        type: 'alert',
                        user_id: student.user_id,
                        link: `/attendance?studentId=${studentId}&date=${date}`
                    }, { transaction: t });

                    // 2. Consecutive Absence Check
                    const consecutiveCount = await checkConsecutiveAbsences(studentId, classId);
                    if (consecutiveCount >= 3) {
                        await Notification.create({
                            message: `PRIORITY: ${student.user?.name} has been absent for ${consecutiveCount} consecutive days.`,
                            type: 'alert',
                            user_id: student.user_id,
                            link: `/attendance/student/${studentId}`
                        }, { transaction: t });
                    }
                }
            }
        }

        await t.commit();
        res.status(200).json({ message: 'Attendance marked successfully' });
    } catch (error: any) {
        await t.rollback();
        res.status(500).json({ message: 'Error marking attendance', error: error.message });
    }
};

export const getAttendance = async (req: Request, res: Response) => {
    try {
        const { classId, date, subjectId } = req.query;

        if (!classId || !date) {
            return res.status(400).json({ message: 'Class ID and Date are required' });
        }

        const whereClause: any = {
            class_id: classId,
            date: date
        };

        if (subjectId) {
            whereClause.subject_id = subjectId;
        } else {
            whereClause.subject_id = null;
        }

            const attendance = await Attendance.findAll({
                where: whereClause,
                include: [
                    {
                        association: 'student',
                        include: [{ association: 'user', attributes: ['name'] }]
                    }
                ]
            });

        res.status(200).json(attendance);
    } catch (error: any) {
        res.status(500).json({ message: 'Error fetching attendance', error: error.message });
    }
};

export const getStudentAttendance = async (req: Request, res: Response) => {
    try {
        const { studentId } = req.params;
        const { startDate, endDate } = req.query;

        const whereClause: any = {
            student_id: studentId
        };

        if (startDate && endDate) {
            whereClause.date = {
                [Op.between]: [startDate, endDate]
            };
        }

        const attendance = await Attendance.findAll({
            where: whereClause,
            order: [['date', 'DESC']]
        });

        res.status(200).json(attendance);
    } catch (error: any) {
        res.status(500).json({ message: 'Error fetching student attendance', error: error.message });
    }
};

export const getAttendanceStats = async (req: Request, res: Response) => {
    try {
        const { classId, month, year } = req.query;

        if (!classId || !month || !year) {
            return res.status(400).json({ message: 'Class ID, Month, and Year are required' });
        }

        const startDate = new Date(Number(year), Number(month) - 1, 1);
        const endDate = new Date(Number(year), Number(month), 0);

            const attendanceRecords = await Attendance.findAll({
                where: {
                    class_id: classId,
                    date: {
                        [Op.between]: [startDate, endDate]
                    }
                },
                include: [
                    {
                        association: 'student',
                        include: [{ association: 'user', attributes: ['name'] }]
                    }
                ]
            });

        // Calculate stats
        const totalDays = new Set(attendanceRecords.map(r => r.date.toString())).size || 1;
        const stats: any = {
            totalClasses: totalDays,
            present: 0,
            absent: 0,
            late: 0,
            excused: 0,
            sick: 0,
            studentStats: {}
        };

        attendanceRecords.forEach(record => {
            // Aggregate counts
            if (stats[record.status] !== undefined) {
                stats[record.status]++;
            }

            // Per student stats
            const studentId = record.student_id;
            if (!stats.studentStats[studentId]) {
                stats.studentStats[studentId] = {
                    name: record.Student?.user?.name || 'Unknown',
                    total: 0,
                    present: 0,
                    absent: 0,
                    late: 0,
                    excused: 0,
                    sick: 0
                };
            }

            stats.studentStats[studentId].total++;
            stats.studentStats[studentId][record.status]++;
        });

        // Calculate percentages
        Object.values(stats.studentStats).forEach((student: any) => {
            student.percentage = ((student.present + student.late) / student.total) * 100;
        });

        res.status(200).json(stats);
    } catch (error: any) {
        console.error('Error fetching stats:', error);
        res.status(500).json({ message: 'Error fetching attendance stats', error: error.message });
    }
};
