import { Router } from 'express';
import { createClass, getAllClasses, getClassById, addSubjectToClass, getClassStudents, getClassSubjects, getClassTimetable, deleteClass } from '../controllers/classController';
import { authenticate, authorize } from '../middleware/authMiddleware';

const router = Router();

router.post('/', authenticate, authorize(['admin']), createClass);
router.get('/', authenticate, authorize(['admin', 'teacher', 'student', 'parent']), getAllClasses);
router.get('/:id', authenticate, authorize(['admin', 'teacher', 'student', 'parent']), getClassById);
router.post('/:classId/subjects', authenticate, authorize(['admin']), addSubjectToClass);

// New integration endpoints
router.get('/:id/students', authenticate, authorize(['admin', 'teacher']), getClassStudents);
router.get('/:id/subjects', authenticate, authorize(['admin', 'teacher', 'student', 'parent']), getClassSubjects);
router.get('/:id/timetable', authenticate, authorize(['admin', 'teacher', 'student', 'parent']), getClassTimetable);

// Delete class
router.delete('/:id', authenticate, authorize(['admin']), deleteClass);

export default router;
