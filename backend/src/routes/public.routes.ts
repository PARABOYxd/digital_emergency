import { Router } from 'express';
import { publicController } from '../controllers/public.controller';

const router = Router();

router.get('/profile/:qrId', publicController.getPublicProfile);
router.get('/about', publicController.getAboutInfo);

export default router;
