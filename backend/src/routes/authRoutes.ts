import { Router } from 'express';
import { validate } from '../middleware/validate';
import { loginSchema } from '../validators/schemas';
import * as authController from '../controllers/authController';

const router = Router();

router.post('/login', validate(loginSchema), authController.login);

export default router;
