import { Router } from 'express';
import { createNotification, getMyNotifications, markAsRead } from '../controllers/notificationController';
import { authenticateToken as authenticate, authorize } from '../middleware/authMiddleware';

const router = Router();

router.post('/', authenticate, authorize(['admin']), createNotification); // Admin can send manual notifications
router.get('/', authenticate, getMyNotifications);
router.put('/:id/read', authenticate, markAsRead);

export default router;
