export interface User {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'teacher' | 'student' | 'parent' | 'staff';
    student?: Student;
    teacher?: Teacher;
    parent?: any;
    image?: string;
}

export interface Student {
    id: number;
    user_id: number;
    user?: User;
    dob: string;
    address: string;
    phone: string;
    class_id: number;
    class?: Class;
    profile_picture?: string;
    gender: 'Male' | 'Female';
    emergency_contact: string;
}

export interface Teacher {
    id: number;
    user_id: number;
    user?: User;
    qualification: string;
    hire_date: string;
    subjects?: Subject[];
}

export interface Class {
    id: number;
    name: string;
    grade_level: number;
    capacity: number;
}

export interface Subject {
    id: number;
    name: string;
    code: string;
    description?: string;
}

export interface Fee {
    id: number;
    student_id: number;
    amount: number;
    type: string;
    description?: string;
    due_date: string;
    status: 'pending' | 'paid' | 'overdue';
    Payments?: Payment[];
}

export interface Payment {
    id: number;
    fee_id: number;
    amount: number;
    method: string;
    transaction_id?: string;
    date: string;
}

export interface Exam {
    id: number;
    name: string;
    date: string;
    total_marks: number;
    subject_id: number;
    class_id: number;
    Subject?: Subject;
    Class?: Class;
}

export interface Result {
    id: number;
    exam_id: number;
    student_id: number;
    marks_obtained: number;
    grade: string;
    remarks?: string;
    Exam?: Exam;
    Student?: Student;
}

export interface TimetableEntry {
    id: number;
    day_of_week: string;
    start_time: string;
    end_time: string;
    room_number: string;
    class_id: number;
    subject_id: number;
    teacher_id: number;
    Subject?: Subject;
    Teacher?: Teacher;
    Class?: Class;
}
