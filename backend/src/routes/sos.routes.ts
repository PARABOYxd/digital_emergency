import { Router } from 'express';
import { sosController } from '../controllers/sos.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

router.post('/trigger', authenticateToken, sosController.trigger);

export default router;
