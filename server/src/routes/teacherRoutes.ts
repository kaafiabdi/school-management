import express from 'express';
import { createTeacher, getTeachers, getTeacherById, updateTeacher, deleteTeacher } from '../controllers/teacherController';
import { upload } from '../config/multer';
import { authenticateToken } from '../middleware/authMiddleware';

const router = express.Router();

router.get('/', getTeachers);
router.use(authenticateToken);
router.post('/', upload.single('profile_picture'), createTeacher);
router.get('/:id', getTeacherById);
router.put('/:id', upload.single('profile_picture'), updateTeacher);
router.delete('/:id', deleteTeacher);

export default router;
