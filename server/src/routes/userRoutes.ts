import { Router } from 'express';
import { createUser, getUsers, getStudents, getTeachers } from '../controllers/userController';

const router = Router();

router.post('/', createUser);
router.get('/', getUsers);
router.get('/students', getStudents);
router.get('/teachers', getTeachers);

export default router;
