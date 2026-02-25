import { Request, Response } from 'express';
import { Exam, Result, Student, Class, Subject, User } from '../models';

export const createExam = async (req: Request, res: Response) => {
    const { name, date, totalMarks, subjectId, classId } = req.body;

    try {
        // Verify class and subject exist
        const classExists = await Class.findByPk(classId);
        if (!classExists) {
            return res.status(404).json({ message: 'Class not found' });
        }

        const subjectExists = await Subject.findByPk(subjectId);
        if (!subjectExists) {
            return res.status(404).json({ message: 'Subject not found' });
        }

        const exam = await Exam.create({
            name,
            date,
            total_marks: totalMarks,
            subject_id: subjectId,
            class_id: classId
        });

        res.status(201).json({ message: 'Exam created successfully', exam });
    } catch (error: any) {
        res.status(500).json({ message: 'Error creating exam', error: error.message });
    }
};

export const getAllExams = async (req: Request, res: Response) => {
    try {
        const exams = await Exam.findAll({
            include: [
                { association: 'subject', attributes: ['id', 'name', 'code'] },
                { association: 'class', attributes: ['id', 'name', 'grade_level'] },
                { association: 'results' }
            ],
            order: [['date', 'DESC']]
        });
        res.status(200).json(exams);
    } catch (error: any) {
        res.status(500).json({ message: 'Error fetching exams', error: error.message });
    }
};

export const getExamsByClass = async (req: Request, res: Response) => {
    const { classId } = req.params;
    try {
        const cId = parseInt(classId as string, 10);
        if (isNaN(cId)) return res.status(400).json({ message: 'Invalid class ID' });

        const exams = await Exam.findAll({
            where: { class_id: cId },
            include: [
                {
                    association: 'subject',
                    attributes: ['id', 'name', 'code']
                },
                {
                    association: 'results'
                }
            ]
        });

        // Add result count to each exam
        const examsWithCount = exams.map((exam: any) => ({
            ...exam.toJSON(),
            resultCount: exam.results?.length || 0
        }));

        res.status(200).json(examsWithCount);
    } catch (error: any) {
        res.status(500).json({ message: 'Error fetching exams', error: error.message });
    }
};

// NEW: Get exam with all students from class
export const getExamWithStudents = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const examId = parseInt(id as string, 10);
        if (isNaN(examId)) return res.status(400).json({ message: 'Invalid exam ID' });

        const exam = await Exam.findByPk(examId, {
            include: [
                {
                    association: 'subject',
                    attributes: ['id', 'name', 'code']
                },
                {
                    association: 'class',
                    attributes: ['id', 'name', 'grade_level']
                },
                {
                    association: 'results',
                    include: [
                        {
                            association: 'student',
                            include: [
                                {
                                    association: 'user',
                                    attributes: ['id', 'name', 'email']
                                }
                            ]
                        }
                    ]
                }
            ]
        });

        if (!exam) {
            return res.status(404).json({ message: 'Exam not found' });
        }

        // Get all students in the class
        const allStudents = await Student.findAll({
            where: { class_id: (exam as any).class_id },
            include: [
                {
                    association: 'user',
                    attributes: ['id', 'name', 'email']
                }
            ]
        });

        // Map students with their results (if any)
        const studentsWithResults = allStudents.map((student: any) => {
            const result = (exam as any).results?.find((r: any) => r.student_id === student.id);
            return {
                ...student.toJSON(),
                result: result || null
            };
        });

        res.status(200).json({
            ...(exam as any).toJSON(),
            students: studentsWithResults
        });
    } catch (error: any) {
        console.error('Error fetching exam with students:', error);
        res.status(500).json({ message: 'Error fetching exam with students', error: error.message });
    }
};

export const recordResult = async (req: Request, res: Response) => {
    const { examId, studentId, marksObtained, grade, remarks } = req.body;

    try {
        // Validate student belongs to exam's class
        const exam = await Exam.findByPk(examId);
        if (!exam) {
            return res.status(404).json({ message: 'Exam not found' });
        }

        const student = await Student.findByPk(studentId);
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        if (student.class_id !== (exam as any).class_id) {
            return res.status(400).json({ message: 'Student does not belong to this exam\'s class' });
        }

        const result = await Result.create({
            exam_id: examId,
            student_id: studentId,
            marks_obtained: marksObtained,
            grade,
            remarks
        });

        res.status(201).json({ message: 'Result recorded successfully', result });
    } catch (error: any) {
        res.status(500).json({ message: 'Error recording result', error: error.message });
    }
};

export const getResultsByStudent = async (req: Request, res: Response) => {
    const { studentId } = req.params;
    try {
        const sId = parseInt(studentId as string, 10);
        if (isNaN(sId)) return res.status(400).json({ message: 'Invalid student ID' });

        const results = await Result.findAll({
            where: { student_id: sId },
            include: [
                {
                    association: 'exam',
                    include: [
                        {
                            association: 'subject',
                            attributes: ['id', 'name', 'code']
                        },
                        {
                            association: 'class',
                            attributes: ['id', 'name']
                        }
                    ]
                }
            ],
            order: [['createdAt', 'DESC']]
        });
        res.status(200).json(results);
    } catch (error: any) {
        res.status(500).json({ message: 'Error fetching results', error: error.message });
    }
};

// NEW: Get all results for an exam
export const getExamResults = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const examId = parseInt(id as string, 10);
        if (isNaN(examId)) return res.status(400).json({ message: 'Invalid exam ID' });

        const results = await Result.findAll({
            where: { exam_id: examId },
            include: [
                {
                    association: 'student',
                    include: [
                        {
                            association: 'user',
                            attributes: ['id', 'name', 'email']
                        }
                    ]
                }
            ],
            order: [['marks_obtained', 'DESC']]
        });

        res.status(200).json(results);
    } catch (error: any) {
        res.status(500).json({ message: 'Error fetching exam results', error: error.message });
    }
};

// NEW: Get class exam performance summary
export const getClassExamSummary = async (req: Request, res: Response) => {
    const { classId } = req.params;
    try {
        const cId = parseInt(classId as string, 10);
        if (isNaN(cId)) return res.status(400).json({ message: 'Invalid class ID' });

        const exams = await Exam.findAll({
            where: { class_id: cId },
            include: [
                {
                    association: 'subject',
                    attributes: ['id', 'name']
                },
                {
                    association: 'results'
                }
            ]
        });

        const summary = exams.map((exam: any) => {
            const results = exam.results || [];
            const totalMarks = exam.total_marks;
            const averageMarks = results.length > 0
                ? results.reduce((sum: number, r: any) => sum + Number(r.marks_obtained), 0) / results.length
                : 0;
            const averagePercentage = (averageMarks / totalMarks) * 100;

            return {
                examId: exam.id,
                examName: exam.name,
                subject: exam.subject?.name,
                date: exam.date,
                totalMarks,
                studentsAppeared: results.length,
                averageMarks: averageMarks.toFixed(2),
                averagePercentage: averagePercentage.toFixed(2),
                highestMarks: results.length > 0 ? Math.max(...results.map((r: any) => Number(r.marks_obtained))) : 0,
                lowestMarks: results.length > 0 ? Math.min(...results.map((r: any) => Number(r.marks_obtained))) : 0
            };
        });

        res.status(200).json(summary);
    } catch (error: any) {
        console.error('Error fetching class exam summary:', error);
        res.status(500).json({ message: 'Error fetching class exam summary', error: error.message });
    }
};
// NEW: Publish results and notify students
export const publishResults = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const examId = parseInt(id as string, 10);
        if (isNaN(examId)) return res.status(400).json({ message: 'Invalid exam ID' });

        const exam = await Exam.findByPk(examId, {
            include: [
                { association: 'subject', attributes: ['name'] },
                { association: 'class', attributes: ['id'] }
            ]
        });

        if (!exam) return res.status(404).json({ message: 'Exam not found' });

        await exam.update({ is_published: true });

        // Notify all students in the class
        const students = await Student.findAll({
            where: { class_id: (exam as any).class_id },
            include: [{ association: 'user', attributes: ['id'] }]
        });

        const Notification = (await import('../models/Notification')).default;

        await Promise.all(students.map(student =>
            Notification.create({
                message: `Result Published: The results for ${exam.name} (${(exam as any).subject?.name}) are now available.`,
                type: 'info',
                user_id: student.user_id,
                link: `/exams/results/${examId}`
            })
        ));

        res.status(200).json({ message: 'Results published and notifications sent' });
    } catch (error: any) {
        console.error('Error publishing results:', error);
        res.status(500).json({ message: 'Error publishing results', error: error.message });
    }
};

// NEW: Get rank list for an exam
export const getRankList = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const examId = parseInt(id as string, 10);
        if (isNaN(examId)) return res.status(400).json({ message: 'Invalid exam ID' });

        const results = await Result.findAll({
            where: { exam_id: examId },
            include: [
                {
                    association: 'student',
                    include: [{ association: 'user', attributes: ['name'] }]
                }
            ],
            order: [['marks_obtained', 'DESC']]
        });

        // Add rank
        const rankList = results.map((result, index) => ({
            rank: index + 1,
            studentName: (result as any).student?.user?.name,
            marks: result.marks_obtained,
            grade: (result as any).grade
        }));

        res.status(200).json(rankList);
    } catch (error: any) {
        res.status(500).json({ message: 'Error generating rank list', error: error.message });
    }
};
