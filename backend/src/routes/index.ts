import { Router } from 'express';

import authRoutes from './auth.routes';
import medicalRoutes from './medical.routes';
import contactRoutes from './contact.routes';
import qrCodeRoutes from './qrcode.routes';
import sosRoutes from './sos.routes';
import publicRoutes from './public.routes';
import paymentRoutes from './payment.routes';
import configRoutes from './config.routes';
import premiumRoutes from './premium.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/medical-profile', medicalRoutes);
router.use('/contacts', contactRoutes);
router.use('/qrcode', qrCodeRoutes);
router.use('/sos', sosRoutes);
router.use('/public', publicRoutes);
router.use('/payment', paymentRoutes);
router.use('/config', configRoutes);
router.use('/premium', premiumRoutes);

router.get('/', (req, res) => {
  res.json({ message: 'Welcome to LifeQR API v1' });
});

export default router;
