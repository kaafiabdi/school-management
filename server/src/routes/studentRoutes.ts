import { Router } from 'express';
import {
    createStudent,
    getStudents,
    getStudentById,
    updateStudent,
    deleteStudent,
    getStudentsByClass
} from '../controllers/studentController';
import { authenticateToken } from '../middleware/authMiddleware';
import { upload } from '../config/multer';

const router = Router();

router.use(authenticateToken);

router.post('/', upload.single('profile_picture'), createStudent);
router.get('/', getStudents);
router.get('/class/:classId', getStudentsByClass);
router.get('/:id', getStudentById);
router.put('/:id', upload.single('profile_picture'), updateStudent);
router.delete('/:id', deleteStudent);

export default router;
