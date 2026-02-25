import { Router } from 'express';
import { createUser, getUsers, getStudents, getTeachers } from '../controllers/userController';
import { upload } from '../config/multer';
import { authenticateToken } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticateToken);

router.post('/', upload.single('profile_picture'), createUser);
router.get('/', getUsers);
router.get('/students', getStudents);
router.get('/teachers', getTeachers);

export default router;
