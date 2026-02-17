import sequelize from '../config/database';
import User from './User';
import Student from './Student';
import Teacher from './Teacher';
import Class from './Class';
import Subject from './Subject';
import ClassSubject from './ClassSubject';
import Attendance from './Attendance';
import Fee from './Fee';
import Payment from './Payment';
import Exam from './Exam';
import Result from './Result';
import Timetable from './Timetable';
import Notification from './Notification';

// Relationships

// User & Roles
User.hasOne(Student, { foreignKey: 'user_id', as: 'student' });
Student.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasOne(Teacher, { foreignKey: 'user_id', as: 'teacher' });
Teacher.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Notification, { foreignKey: 'user_id' });
Notification.belongsTo(User, { foreignKey: 'user_id' });

// Parent-Student Relationship
// Assuming Parent is also a User, we can link Students to Parents (User)
Student.belongsTo(User, { as: 'Parent', foreignKey: 'parent_id' });
User.hasMany(Student, { as: 'Children', foreignKey: 'parent_id' });

// Classes & Subjects
Class.belongsToMany(Subject, { through: ClassSubject, foreignKey: 'class_id', as: 'subjects' });
Subject.belongsToMany(Class, { through: ClassSubject, foreignKey: 'subject_id', as: 'classes' });

// ClassSubject - Direct associations for eager loading
Class.hasMany(ClassSubject, { foreignKey: 'class_id', as: 'classSubjects' });
Subject.hasMany(ClassSubject, { foreignKey: 'subject_id', as: 'subjectClasses' });

// Teacher & Subjects/Classes
// A teacher teaches a subject to a class
Teacher.hasMany(ClassSubject, { foreignKey: 'teacher_id', as: 'assignments' });
ClassSubject.belongsTo(Teacher, { foreignKey: 'teacher_id', as: 'teacher' });
ClassSubject.belongsTo(Class, { foreignKey: 'class_id', as: 'class' });
ClassSubject.belongsTo(Subject, { foreignKey: 'subject_id', as: 'subject' });

// Student & Classes
Class.hasMany(Student, { foreignKey: 'class_id', as: 'students' });
Student.belongsTo(Class, { foreignKey: 'class_id', as: 'class' });

// Attendance
Student.hasMany(Attendance, { foreignKey: 'student_id', as: 'attendances' });
Attendance.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });

Class.hasMany(Attendance, { foreignKey: 'class_id', as: 'attendances' });
Attendance.belongsTo(Class, { foreignKey: 'class_id', as: 'class' });

Subject.hasMany(Attendance, { foreignKey: 'subject_id', as: 'attendances' });
Attendance.belongsTo(Subject, { foreignKey: 'subject_id', as: 'subject' });

// Fees & Payments
Student.hasMany(Fee, { foreignKey: 'student_id', as: 'fees' });
Fee.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });

Fee.hasMany(Payment, { foreignKey: 'fee_id', as: 'payments' });
Payment.belongsTo(Fee, { foreignKey: 'fee_id', as: 'fee' });

// Exams & Results
Subject.hasMany(Exam, { foreignKey: 'subject_id', as: 'exams' });
Exam.belongsTo(Subject, { foreignKey: 'subject_id', as: 'subject' });

Class.hasMany(Exam, { foreignKey: 'class_id', as: 'exams' });
Exam.belongsTo(Class, { foreignKey: 'class_id', as: 'class' });

Exam.hasMany(Result, { foreignKey: 'exam_id', as: 'results' });
Result.belongsTo(Exam, { foreignKey: 'exam_id', as: 'exam' });

Student.hasMany(Result, { foreignKey: 'student_id', as: 'results' });
Result.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });

// Timetable
Class.hasMany(Timetable, { foreignKey: 'class_id', as: 'timetables' });
Timetable.belongsTo(Class, { foreignKey: 'class_id', as: 'class' });

Subject.hasMany(Timetable, { foreignKey: 'subject_id', as: 'timetables' });
Timetable.belongsTo(Subject, { foreignKey: 'subject_id', as: 'subject' });

Teacher.hasMany(Timetable, { foreignKey: 'teacher_id', as: 'timetables' });
Timetable.belongsTo(Teacher, { foreignKey: 'teacher_id', as: 'teacher' });

export {
    sequelize,
    User,
    Student,
    Teacher,
    Class,
    Subject,
    ClassSubject,
    Attendance,
    Fee,
    Payment,
    Exam,
    Result,
    Timetable,
    Notification
};
