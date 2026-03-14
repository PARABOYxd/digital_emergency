import { Router } from 'express';
import { qrCodeController } from '../controllers/qrcode.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

router.get('/my-qr', authenticateToken, qrCodeController.getMyQrCode);

export default router;
