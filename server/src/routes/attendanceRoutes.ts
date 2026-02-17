import express from 'express';
import { markAttendance, getAttendance, getStudentAttendance, getAttendanceStats } from '../controllers/attendanceController';

const router = express.Router();

router.post('/', markAttendance); // POST /api/attendance (Bulk mark)
router.get('/stats', getAttendanceStats); // GET /api/attendance/stats?classId=1&month=10&year=2023
router.get('/', getAttendance); // GET /api/attendance?classId=1&date=2023-10-27
router.get('/student/:studentId', getStudentAttendance); // GET /api/attendance/student/1

export default router;
