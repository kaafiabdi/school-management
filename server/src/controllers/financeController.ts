import { Request, Response } from 'express';
import { Fee, Payment, Student, User, Class } from '../models';
import sequelize from '../config/database';

export const createFee = async (req: Request, res: Response) => {
    const { studentId, amount, type, description, dueDate } = req.body;

    try {
        const fee = await Fee.create({
            student_id: studentId,
            amount,
            type,
            description,
            due_date: dueDate,
            status: 'pending'
        });

        res.status(201).json({ message: 'Fee created successfully', fee });
    } catch (error: any) {
        res.status(500).json({ message: 'Error creating fee', error: error.message });
    }
};

// NEW: Create fees for entire class
export const createFeeForClass = async (req: Request, res: Response) => {
    const t = await sequelize.transaction();
    try {
        const { classId, amount, type, description, dueDate } = req.body;

        if (!classId || !amount || !type || !dueDate) {
            await t.rollback();
            return res.status(400).json({ message: 'Missing required fields' });
        }

        // Get all students in the class
        const students = await Student.findAll({
            where: { class_id: classId },
            transaction: t
        });

        if (students.length === 0) {
            await t.rollback();
            return res.status(404).json({ message: 'No students found in this class' });
        }

        // Create fee for each student
        const fees = await Promise.all(
            students.map(student =>
                Fee.create({
                    student_id: student.id,
                    amount,
                    type,
                    description,
                    due_date: dueDate,
                    status: 'pending'
                }, { transaction: t })
            )
        );

        await t.commit();
        res.status(201).json({
            message: `Fees created successfully for ${fees.length} students`,
            count: fees.length,
            fees
        });
    } catch (error: any) {
        await t.rollback();
        console.error('Error creating fees for class:', error);
        res.status(500).json({ message: 'Error creating fees for class', error: error.message });
    }
};

export const getFeesByStudent = async (req: Request, res: Response) => {
    const { studentId } = req.params;
    try {
        const fees = await Fee.findAll({
            where: { student_id: studentId },
            include: [
                {
                    association: 'payments'
                },
                {
                    association: 'student',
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
                }
            ]
        });
        res.status(200).json(fees);
    } catch (error: any) {
        res.status(500).json({ message: 'Error fetching fees', error: error.message });
    }
};

// NEW: Get fees by class
export const getFeesByClass = async (req: Request, res: Response) => {
    const { classId } = req.params;
    try {
        const fees = await Fee.findAll({
            include: [
                {
                    association: 'student',
                    where: { class_id: classId },
                    include: [
                        {
                            association: 'user',
                            attributes: ['id', 'name', 'email']
                        }
                    ]
                },
                {
                    association: 'payments'
                }
            ]
        });
        res.status(200).json(fees);
    } catch (error: any) {
        res.status(500).json({ message: 'Error fetching fees for class', error: error.message });
    }
};

// NEW: Get financial summary
export const getFeeSummary = async (req: Request, res: Response) => {
    try {
        const fees = await Fee.findAll({
            include: [
                {
                    association: 'payments'
                },
                {
                    association: 'student',
                    include: [
                        {
                            association: 'class',
                            attributes: ['id', 'name']
                        }
                    ]
                }
            ]
        });

        const summary = {
            totalRevenue: 0,
            paidRevenue: 0,
            pendingRevenue: 0,
            overdueRevenue: 0,
            byClass: {} as any,
            byType: {} as any
        };

        fees.forEach((fee: any) => {
            const feeAmount = Number(fee.amount);
            const paidAmount = fee.payments?.reduce((sum: number, payment: any) => sum + Number(payment.amount), 0) || 0;

            summary.totalRevenue += feeAmount;
            summary.paidRevenue += paidAmount;

            if (fee.status === 'pending') {
                summary.pendingRevenue += feeAmount - paidAmount;
            } else if (fee.status === 'overdue') {
                summary.overdueRevenue += feeAmount - paidAmount;
            }

            // By class
            const className = fee.student?.class?.name || 'Unassigned';
            if (!summary.byClass[className]) {
                summary.byClass[className] = { total: 0, paid: 0, pending: 0 };
            }
            summary.byClass[className].total += feeAmount;
            summary.byClass[className].paid += paidAmount;
            summary.byClass[className].pending += feeAmount - paidAmount;

            // By type
            if (!summary.byType[fee.type]) {
                summary.byType[fee.type] = { total: 0, paid: 0, pending: 0 };
            }
            summary.byType[fee.type].total += feeAmount;
            summary.byType[fee.type].paid += paidAmount;
            summary.byType[fee.type].pending += feeAmount - paidAmount;
        });

        res.status(200).json(summary);
    } catch (error: any) {
        console.error('Error fetching fee summary:', error);
        res.status(500).json({ message: 'Error fetching fee summary', error: error.message });
    }
};

export const recordPayment = async (req: Request, res: Response) => {
    const t = await sequelize.transaction();
    try {
        const { feeId, amount, method, transactionId } = req.body;
        const fId = parseInt(feeId as string, 10);
        const fee = await Fee.findByPk(fId, { transaction: t });

        if (!fee) {
            await t.rollback();
            return res.status(404).json({ message: 'Fee not found' });
        }

        const payment = await Payment.create({
            fee_id: fId,
            amount,
            method,
            transaction_id: transactionId,
            date: new Date()
        }, { transaction: t });

        // Calculate total paid amount
        const allPayments = await Payment.findAll({
            where: { fee_id: fId },
            transaction: t
        });

        const totalPaid = allPayments.reduce((sum, p: any) => sum + Number(p.amount), 0);

        // Update fee status based on total payments
        if (totalPaid >= Number(fee.amount)) {
            await fee.update({ status: 'paid' }, { transaction: t });
        }

        await t.commit();
        res.status(201).json({ message: 'Payment recorded successfully', payment });
    } catch (error: any) {
        await t.rollback();
        console.error('Error recording payment:', error);
        res.status(500).json({ message: 'Error recording payment', error: error.message });
    }
};
