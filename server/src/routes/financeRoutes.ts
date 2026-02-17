import { Router } from 'express';
import { createFee, createFeeForClass, getFeesByStudent, getFeesByClass, getFeeSummary, recordPayment } from '../controllers/financeController';
import { authenticate, authorize } from '../middleware/authMiddleware';

const router = Router();

router.post('/fees', authenticate, authorize(['admin', 'accountant']), createFee);
router.post('/fees/class', authenticate, authorize(['admin', 'accountant']), createFeeForClass);
router.get('/fees/student/:studentId', authenticate, authorize(['admin', 'student', 'parent', 'accountant']), getFeesByStudent);
router.get('/fees/class/:classId', authenticate, authorize(['admin', 'teacher', 'accountant']), getFeesByClass);
router.get('/summary', authenticate, authorize(['admin', 'accountant']), getFeeSummary);
router.post('/payments', authenticate, authorize(['admin', 'accountant']), recordPayment);

export default router;
