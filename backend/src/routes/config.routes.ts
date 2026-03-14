import { Router } from 'express';
import { configController } from '../controllers/config.controller';

const router = Router();

router.get('/features', configController.getFeatures);

export default router;
