import { Router } from 'express';
import { getDashboardStats, getMyStudentDashboard } from '../controllers/dashboardController';
import { authenticateToken as authenticate } from '../middleware/authMiddleware';

const router = Router();

router.get('/stats', authenticate, getDashboardStats);
router.get('/student/me', authenticate, getMyStudentDashboard);

export default router;
