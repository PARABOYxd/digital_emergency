import { Router } from 'express';
import { medicalProfileController } from '../controllers/medical.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

router.get('/my-profile', authenticateToken, medicalProfileController.getMyProfile);
router.put('/my-profile', authenticateToken, medicalProfileController.updateMyProfile);

export default router;
