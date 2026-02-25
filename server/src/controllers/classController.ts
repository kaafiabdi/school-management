import { Request, Response } from 'express';
import { Class, Subject, ClassSubject, Teacher, Student, User, Timetable } from '../models';

export const createClass = async (req: Request, res: Response) => {
    const { name, grade_level } = req.body;

    try {
        const newClass = await Class.create({ name, grade_level });
        res.status(201).json({ message: 'Class created successfully', class: newClass });
    } catch (error) {
        res.status(500).json({ message: 'Error creating class', error });
    }
};

export const getAllClasses = async (req: Request, res: Response) => {
    try {
        const classes = await Class.findAll({
            include: [
                {
                    model: Subject,
                    as: 'subjects',
                    attributes: ['id', 'name', 'code'],
                    through: { attributes: [] }
                }
            ]
        });

        // Add student count for each class
        const classesWithCount = await Promise.all(
            classes.map(async (classItem: any) => {
                const studentCount = await Student.count({
                    where: { class_id: classItem.id }
                });
                return {
                    ...classItem.toJSON(),
                    studentCount
                };
            })
        );

        res.status(200).json(classesWithCount);
    } catch (error: any) {
        console.error('Error fetching classes:', error);
        res.status(500).json({ message: 'Error fetching classes', error: error.message });
    }
};

export const getClassById = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const classId = parseInt(id as string, 10);
        if (isNaN(classId)) return res.status(400).json({ message: 'Invalid class ID' });

        const classItem = await Class.findByPk(classId, {
            include: [
                {
                    model: Subject,
                    as: 'subjects',
                    attributes: ['id', 'name', 'code', 'description'],
                    through: { attributes: [] }
                },
                {
                    association: 'students',
                    include: [
                        {
                            association: 'user',
                            attributes: ['id', 'name', 'email']
                        }
                    ]
                },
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
                                    attributes: ['id', 'name', 'email']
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
            ],
        });

        if (!classItem) {
            return res.status(404).json({ message: 'Class not found' });
        }

        res.status(200).json(classItem);
    } catch (error: any) {
        console.error('Error fetching class:', error);
        res.status(500).json({ message: 'Error fetching class', error: error.message });
    }
};

export const addSubjectToClass = async (req: Request, res: Response) => {
    const { classId } = req.params;
    const { subjectId, teacherId } = req.body;

    try {
        const cId = Number(classId);
        if (isNaN(cId)) return res.status(400).json({ message: 'Invalid class ID' });

        const classItem = await Class.findByPk(cId);
        if (!classItem) return res.status(404).json({ message: 'Class not found' });

        const subject = await Subject.findByPk(subjectId);
        if (!subject) return res.status(404).json({ message: 'Subject not found' });

        // Optionally check if teacher exists if teacherId is provided
        if (teacherId) {
            const teacher = await Teacher.findByPk(teacherId);
            if (!teacher) return res.status(404).json({ message: 'Teacher not found' });
        }

        await ClassSubject.create({
            class_id: cId,
            subject_id: subjectId,
            teacher_id: teacherId || null
        });

        res.status(201).json({ message: 'Subject assigned to class successfully' });
    } catch (error: any) {
        res.status(500).json({ message: 'Error assigning subject', error: error.message });
    }
};

// NEW ENDPOINTS FOR INTEGRATION

export const getClassStudents = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const classId = parseInt(id as string, 10);
        if (isNaN(classId)) return res.status(400).json({ message: 'Invalid class ID' });

        const students = await Student.findAll({
            where: { class_id: classId },
            include: [
                {
                    association: 'user',
                    attributes: ['id', 'name', 'email']
                }
            ]
        });

        res.status(200).json(students);
    } catch (error: any) {
        console.error('Error fetching class students:', error);
        res.status(500).json({ message: 'Error fetching class students', error: error.message });
    }
};

export const getClassSubjects = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const classId = parseInt(id as string, 10);
        if (isNaN(classId)) return res.status(400).json({ message: 'Invalid class ID' });

        const classSubjects = await ClassSubject.findAll({
            where: { class_id: classId },
            include: [
                {
                    association: 'subject',
                    attributes: ['id', 'name', 'code', 'description']
                },
                {
                    association: 'teacher',
                    include: [
                        {
                            association: 'user',
                            attributes: ['id', 'name', 'email']
                        }
                    ]
                }
            ]
        });

        res.status(200).json(classSubjects);
    } catch (error: any) {
        console.error('Error fetching class subjects:', error);
        res.status(500).json({ message: 'Error fetching class subjects', error: error.message });
    }
};

export const getClassTimetable = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const classId = parseInt(id as string, 10);
        if (isNaN(classId)) return res.status(400).json({ message: 'Invalid class ID' });

        const timetable = await Timetable.findAll({
            where: { class_id: classId },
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
                            attributes: ['id', 'name', 'email']
                        }
                    ]
                }
            ],
            order: [
                ['day_of_week', 'ASC'],
                ['start_time', 'ASC']
            ]
        });

        res.status(200).json(timetable);
    } catch (error: any) {
        console.error('Error fetching class timetable:', error);
        res.status(500).json({ message: 'Error fetching class timetable', error: error.message });
    }
};

export const deleteClass = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const classId = parseInt(id as string, 10);
        if (isNaN(classId)) return res.status(400).json({ message: 'Invalid class ID' });

        const classItem = await Class.findByPk(classId);
        if (!classItem) {
            return res.status(404).json({ message: 'Class not found' });
        }

        // Check if there are students enrolled
        const studentCount = await Student.count({ where: { class_id: classId } });
        if (studentCount > 0) {
            return res.status(400).json({
                message: `Cannot delete class. ${studentCount} student(s) are currently enrolled.`,
                studentCount
            });
        }

        // Delete the class (cascade deletes will handle related records)
        await classItem.destroy();
        res.status(200).json({ message: 'Class deleted successfully' });
    } catch (error: any) {
        console.error('Error deleting class:', error);
        res.status(500).json({ message: 'Error deleting class', error: error.message });
    }
};

export const updateClass = async (req: Request, res: Response) => {
    const { id } = req.params;
    const { name, grade_level } = req.body;
    try {
        const classId = parseInt(id as string, 10);
        if (isNaN(classId)) return res.status(400).json({ message: 'Invalid class ID' });

        const classItem = await Class.findByPk(classId);
        if (!classItem) return res.status(404).json({ message: 'Class not found' });

        await classItem.update({ name: name ?? classItem.name, grade_level: grade_level ?? classItem.grade_level });

        res.status(200).json({ message: 'Class updated successfully', class: classItem });
    } catch (error: any) {
        console.error('Error updating class:', error);
        res.status(500).json({ message: 'Error updating class', error: error.message });
    }
};
