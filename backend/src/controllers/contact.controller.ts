import { Response } from 'express';
import { emergencyContactService } from '../services/contact.service';
import { AuthRequest } from '../middlewares/auth.middleware';
import { ApiResponse } from '../utils/response.util';

export class EmergencyContactController {
  
  async getContacts(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return ApiResponse.error(res, 'Unauthorized', null, 401);

      const contacts = await emergencyContactService.getContacts(userId);
      return ApiResponse.success(res, 'Contacts fetched successfully', { contacts });
    } catch (error: any) {
      return ApiResponse.error(res, 'Failed to fetch contacts', error, 500);
    }
  }

  async addContact(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return ApiResponse.error(res, 'Unauthorized', null, 401);

      const newContact = await emergencyContactService.addContact(userId, req.body);
      return ApiResponse.success(res, 'Contact added successfully', { contact: newContact }, 201);
    } catch (error: any) {
      if (error.message.includes("limit reached")) {
        return ApiResponse.error(res, error.message, null, 403);
      }
      return ApiResponse.error(res, 'Failed to add contact', error.message, 500);
    }
  }

  async removeContact(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const contactId = req.params.id as string;
      if (!userId) return ApiResponse.error(res, 'Unauthorized', null, 401);

      await emergencyContactService.removeContact(userId, contactId);
      return ApiResponse.success(res, 'Contact removed successfully');
    } catch (error: any) {
      return ApiResponse.error(res, 'Failed to remove contact', error, 500);
    }
  }
}

export const emergencyContactController = new EmergencyContactController();
