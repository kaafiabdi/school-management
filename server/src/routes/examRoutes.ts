import { Router } from 'express';
import {
    createExam,
    getAllExams,
    getExamsByClass,
    recordResult,
    getResultsByStudent,
    getExamWithStudents,
    getExamResults,
    getClassExamSummary,
    publishResults,
    getRankList
} from '../controllers/examController';
import { authenticateToken as authenticate, authorize } from '../middleware/authMiddleware';

const router = Router();

router.post('/', authenticate, authorize(['admin', 'teacher']), createExam);
router.get('/', authenticate, authorize(['admin', 'teacher']), getAllExams);
router.get('/class/:classId', authenticate, authorize(['admin', 'teacher']), getExamsByClass);
router.get('/:id/students', authenticate, authorize(['admin', 'teacher']), getExamWithStudents);
router.get('/:id/results', authenticate, authorize(['admin', 'teacher']), getExamResults);
router.get('/class/:classId/summary', authenticate, authorize(['admin', 'teacher']), getClassExamSummary);
router.post('/:id/publish', authenticate, authorize(['admin', 'teacher']), publishResults);
router.get('/:id/rank-list', authenticate, authorize(['admin', 'teacher', 'student', 'parent']), getRankList);
router.post('/results', authenticate, authorize(['admin', 'teacher']), recordResult);
router.get('/student/:studentId', authenticate, authorize(['admin', 'teacher', 'student', 'parent']), getResultsByStudent);

export default router;
