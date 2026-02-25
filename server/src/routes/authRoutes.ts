import { Router } from 'express';
import { login, getMe } from '../controllers/authController';
import { authenticateToken as authenticate } from '../middleware/authMiddleware';

const router = Router();

router.post('/login', login);
router.get('/me', authenticate, getMe);

export default router;
