import { Router } from 'express';
import { createExam, getExamsByClass, recordResult, getResultsByStudent } from '../controllers/examController';
import { authenticate, authorize } from '../middleware/authMiddleware';

const router = Router();

router.post('/', authenticate, authorize(['admin', 'teacher']), createExam);
router.get('/class/:classId', authenticate, authorize(['admin', 'teacher']), getExamsByClass);
router.post('/results', authenticate, authorize(['admin', 'teacher']), recordResult);
router.get('/student/:studentId', authenticate, authorize(['admin', 'teacher', 'student', 'parent']), getResultsByStudent);

export default router;
