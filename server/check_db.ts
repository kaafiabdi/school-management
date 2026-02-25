import { Student, Teacher, Class, Subject, Fee, Payment } from './src/models';
import sequelize from './src/config/database';

async function check() {
    try {
        await sequelize.authenticate();
        console.log('Connection has been established successfully.');

        const studentCount = await Student.count();
        const teacherCount = await Teacher.count();
        const classCount = await Class.count();
        const subjectCount = await Subject.count();
        const feeCount = await Fee.count();
        const paymentCount = await Payment.count();

        console.log({
            students: studentCount,
            teachers: teacherCount,
            classes: classCount,
            subjects: subjectCount,
            fees: feeCount,
            payments: paymentCount
        });

        process.exit(0);
    } catch (error) {
        console.error('Unable to connect to the database:', error);
        process.exit(1);
    }
}

check();
