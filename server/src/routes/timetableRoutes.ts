import { Router } from 'express';
import {
    createTimetableEntry,
    getTimetableByClass,
    getTimetableByTeacher,
    getAllTimetable,
    updateTimetableEntry,
    deleteTimetableEntry,
    getTeacherWorkload,
    getRoomOccupancy
} from '../controllers/timetableController';
import { authenticateToken as authenticate, authorize } from '../middleware/authMiddleware';

const router = Router();

router.post('/', authenticate, authorize(['admin']), createTimetableEntry);
router.get('/', authenticate, authorize(['admin']), getAllTimetable);
router.get('/class/:classId', authenticate, authorize(['admin', 'teacher', 'student', 'parent']), getTimetableByClass);
router.get('/teacher/:teacherId', authenticate, authorize(['admin', 'teacher']), getTeacherWorkload);
router.get('/stats/workload', authenticate, authorize(['admin']), getTeacherWorkload);
router.get('/stats/occupancy', authenticate, authorize(['admin']), getRoomOccupancy);
router.put('/:id', authenticate, authorize(['admin']), updateTimetableEntry);
router.delete('/:id', authenticate, authorize(['admin']), deleteTimetableEntry);

export default router;
