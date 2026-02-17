import sequelize from '../config/database';
import { User, Student, Teacher, Class, Subject, ClassSubject } from '../models';

const testModels = async () => {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        // Force sync to recreate tables
        await sequelize.sync({ force: true });
        console.log('Database synced.');

        // Create Admin
        const adminUser = await User.create({
            name: 'Admin User',
            email: 'admin@school.com',
            password: 'password123',
            role: 'admin',
        });
        console.log('Admin created:', adminUser.id);

        // Create Teacher
        const teacherUser = await User.create({
            name: 'Teacher One',
            email: 'teacher1@school.com',
            password: 'password123',
            role: 'teacher',
        });
        const teacherProfile = await Teacher.create({
            user_id: teacherUser.id,
            qualification: 'B.Ed',
            phone: '1234567890',
            address: '123 Teacher Lane',
        });
        console.log('Teacher created:', teacherProfile.id);

        // Create Class
        const grade1 = await Class.create({
            name: 'Grade 1A',
            grade_level: '1',
        });
        console.log('Class created:', grade1.id);

        // Create Subject
        const math = await Subject.create({
            name: 'Mathematics',
            code: 'MATH101',
            description: 'Basic Math',
        });
        console.log('Subject created:', math.id);

        // Assign Subject to Class with Teacher
        await ClassSubject.create({
            class_id: grade1.id,
            subject_id: math.id,
            teacher_id: teacherProfile.id,
        });
        console.log('Subject assigned to Class with Teacher.');

        // Create Student
        const studentUser = await User.create({
            name: 'Student One',
            email: 'student1@school.com',
            password: 'password123',
            role: 'student',
        });
        const studentProfile = await Student.create({
            user_id: studentUser.id,
            dob: new Date('2015-01-01'),
            address: '456 Student St',
            phone: '0987654321',
            class_id: grade1.id,
        });
        console.log('Student created:', studentProfile.id);

        console.log('All tests passed!');
    } catch (error) {
        console.error('Test failed:', error);
    } finally {
        await sequelize.close();
    }
};

testModels();
