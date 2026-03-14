import { Router } from 'express';
import { emergencyContactController } from '../controllers/contact.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', authenticateToken, emergencyContactController.getContacts);
router.post('/', authenticateToken, emergencyContactController.addContact);
router.delete('/:id', authenticateToken, emergencyContactController.removeContact);

export default router;
