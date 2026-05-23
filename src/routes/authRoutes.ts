import { Router } from 'express';
import { registerUser, loginUser } from '../controllers/authController';

const router = Router();

// Hantar data ke sini untuk Register & Login
router.post('/register', registerUser);
router.post('/login', loginUser);

export default router;
