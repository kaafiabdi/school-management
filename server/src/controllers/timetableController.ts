import { Request, Response } from 'express';
import { Timetable, Class, Subject, Teacher, User } from '../models';
import { Op } from 'sequelize';

// Helper to check for conflicts
const checkConflicts = async (
    dayOfWeek: string,
    startTime: string,
    endTime: string,
    teacherId: number,
    classId: number,
    roomNumber: string,
    excludeId?: number
) => {
    const whereClause: any = {
        day_of_week: dayOfWeek,
        [Op.and]: [
            { start_time: { [Op.lt]: endTime } },
            { end_time: { [Op.gt]: startTime } }
        ]
    };

    if (excludeId) {
        whereClause.id = { [Op.ne]: excludeId };
    }

    const conflicts = await Timetable.findAll({
        where: whereClause
    });

    for (const conflict of conflicts) {
        if (conflict.teacher_id === teacherId) return { type: 'Teacher', message: 'Teacher is already assigned to another class at this time.' };
        if (conflict.class_id === classId) return { type: 'Class', message: 'Class already has a subject scheduled for this time.' };
        if (conflict.room_number === roomNumber) return { type: 'Room', message: 'Room is already occupied by another class at this time.' };
    }

    return null;
};

export const createTimetableEntry = async (req: Request, res: Response) => {
    const { dayOfWeek, startTime, endTime, roomNumber, classId, subjectId, teacherId } = req.body;

    try {
        const conflict = await checkConflicts(dayOfWeek, startTime, endTime, teacherId, classId, roomNumber);
        if (conflict) {
            return res.status(400).json({ message: conflict.message, conflictType: conflict.type });
        }

        const entry = await Timetable.create({
            day_of_week: dayOfWeek,
            start_time: startTime,
            end_time: endTime,
            room_number: roomNumber,
            class_id: classId,
            subject_id: subjectId,
            teacher_id: teacherId
        });

        res.status(201).json({ message: 'Timetable entry created successfully', entry });
    } catch (error) {
        res.status(500).json({ message: 'Error creating timetable entry', error });
    }
};

export const updateTimetableEntry = async (req: Request, res: Response) => {
    const { id } = req.params;
    const { dayOfWeek, startTime, endTime, roomNumber, classId, subjectId, teacherId } = req.body;

    try {
        const conflict = await checkConflicts(dayOfWeek, startTime, endTime, teacherId, classId, roomNumber, parseInt(id as string));
        if (conflict) {
            return res.status(400).json({ message: conflict.message, conflictType: conflict.type });
        }

        const [updated] = await Timetable.update({
            day_of_week: dayOfWeek,
            start_time: startTime,
            end_time: endTime,
            room_number: roomNumber,
            class_id: classId,
            subject_id: subjectId,
            teacher_id: teacherId
        }, {
            where: { id }
        });

        if (updated) {
            const updatedEntry = await Timetable.findByPk(parseInt(id as string, 10));
            return res.status(200).json({ message: 'Timetable entry updated successfully', entry: updatedEntry });
        }
        res.status(404).json({ message: 'Timetable entry not found' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating timetable entry', error });
    }
};

export const deleteTimetableEntry = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const deleted = await Timetable.destroy({ where: { id: parseInt(id as string, 10) } });
        if (deleted) {
            return res.status(200).json({ message: 'Timetable entry deleted successfully' });
        }
        res.status(404).json({ message: 'Timetable entry not found' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting timetable entry', error });
    }
};

export const getTimetableByClass = async (req: Request, res: Response) => {
    const { classId } = req.params;
    try {
        const cId = parseInt(classId as string, 10);
        if (isNaN(cId)) return res.status(400).json({ message: 'Invalid class ID' });

        const timetable = await Timetable.findAll({
            where: { class_id: cId },
            include: [
                { model: Subject, as: 'subject', attributes: ['name', 'code'] },
                { model: Teacher, as: 'teacher', include: [{ model: User, as: 'user' }] },
                { model: Class, as: 'class', attributes: ['name', 'grade_level'] }
            ]
        });
        res.status(200).json(timetable);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching timetable', error });
    }
};

export const getTimetableByTeacher = async (req: Request, res: Response) => {
    const { teacherId } = req.params;
    try {
        const tId = parseInt(teacherId as string, 10);
        if (isNaN(tId)) return res.status(400).json({ message: 'Invalid teacher ID' });

        const timetable = await Timetable.findAll({
            where: { teacher_id: tId },
            include: [
                { model: Subject, as: 'subject', attributes: ['name', 'code'] },
                { model: Class, as: 'class', attributes: ['name', 'grade_level'] }
            ]
        });
        res.status(200).json(timetable);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching timetable', error });
    }
};

export const getAllTimetable = async (req: Request, res: Response) => {
    try {
        const { classId, teacherId } = req.query;
        const whereClause: any = {};

        if (classId) {
            whereClause.class_id = parseInt(classId as string, 10);
        }

        if (teacherId) {
            whereClause.teacher_id = parseInt(teacherId as string, 10);
        }

        const timetable = await Timetable.findAll({
            where: whereClause,
            include: [
                { model: Subject, as: 'subject', attributes: ['name', 'code'] },
                { model: Teacher, as: 'teacher', include: [{ model: User, as: 'user' }] },
                { model: Class, as: 'class', attributes: ['name', 'grade_level'] }
            ]
        });
        res.status(200).json(timetable);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching all timetable entries', error });
    }
};

export const getTeacherWorkload = async (req: Request, res: Response) => {
    try {
        const teachers = await Teacher.findAll({
            include: [
                { model: User, as: 'user', attributes: ['name'] },
                { model: Timetable, as: 'timetables' }
            ]
        });

        const workload = teachers.map((t: any) => {
            const sessions = t.timetables || [];
            return {
                teacherName: t.user?.name,
                sessionCount: sessions.length,
                // Simplified workload: count of periods. Could be expanded to hours.
            };
        });

        res.status(200).json(workload);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching teacher workload', error });
    }
};

export const getRoomOccupancy = async (req: Request, res: Response) => {
    try {
        const timetable = await Timetable.findAll({
            attributes: ['room_number', 'day_of_week', 'start_time', 'end_time']
        });

        // Group by room
        const occupancy: any = {};
        timetable.forEach(entry => {
            if (!occupancy[entry.room_number]) {
                occupancy[entry.room_number] = [];
            }
            occupancy[entry.room_number].push(entry);
        });

        res.status(200).json(occupancy);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching room occupancy', error });
    }
};
