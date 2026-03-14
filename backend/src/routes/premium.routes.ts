import { Router } from 'express';
import { locationController } from '../controllers/location.controller';
import { accidentController } from '../controllers/accident.controller';
import { documentController } from '../controllers/document.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

// Apply auth middleware to all premium routes
router.use(authenticateToken as any);

// Location
router.post('/location/update', locationController.updateLocation);
router.get('/location/:userId', locationController.getLiveLocation);

// Accidents
router.post('/accidents/report', accidentController.reportAccident);
router.get('/accidents/my-events', accidentController.getMyEvents);

// Documents
router.post('/documents/upload', documentController.uploadDocument);
router.get('/documents/my-docs', documentController.getMyDocuments);

export default router;
