import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import * as userController from '../controllers/userController';

const router = Router();

router.get('/', requireAuth, userController.listUsers);

export default router;
