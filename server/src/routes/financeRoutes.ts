import { Router } from 'express';
import { createFee, createFeeForClass, getFeesByStudent, getFeesByClass, getFeeSummary, recordPayment, getAllFees, getFeeById } from '../controllers/financeController';
import { authenticateToken as authenticate, authorize } from '../middleware/authMiddleware';

const router = Router();

router.post('/fees', authenticate, authorize(['admin', 'accountant']), createFee);
router.get('/fees', authenticate, authorize(['admin', 'accountant']), getAllFees);
router.get('/fees/:id', authenticate, authorize(['admin', 'accountant', 'student', 'parent']), getFeeById);
router.post('/fees/class', authenticate, authorize(['admin', 'accountant']), createFeeForClass);
router.get('/fees/student/:studentId', authenticate, authorize(['admin', 'student', 'parent', 'accountant']), getFeesByStudent);
router.get('/fees/class/:classId', authenticate, authorize(['admin', 'teacher', 'accountant']), getFeesByClass);
router.get('/summary', authenticate, authorize(['admin', 'accountant']), getFeeSummary);
router.post('/payments', authenticate, authorize(['admin', 'accountant']), recordPayment);

export default router;
