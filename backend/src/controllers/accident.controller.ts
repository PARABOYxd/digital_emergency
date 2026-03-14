import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { ApiResponse } from '../utils/response.util';
import prisma from '../config/db';

export class AccidentController {
  async reportAccident(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const { type, latitude, longitude } = req.body;

      if (!userId) return ApiResponse.error(res, 'Unauthorized', null, 401);

      const event = await prisma.accidentEvent.create({
        data: {
          userId,
          type: type || 'CRASH',
          status: 'PENDING',
          latitude,
          longitude,
        },
      });

      // TODO: Here you would integrate SMS/Call alerts to emergency contacts
      // const contacts = await prisma.emergencyContact.findMany({ where: { userId } });
      // contacts.forEach(c => smsService.send(c.phone, `Crash detected for ${user.name}...`));

      return ApiResponse.success(res, 'Accident reported successfully', event);
    } catch (error: any) {
      return ApiResponse.error(res, 'Failed to report accident', error.message, 500);
    }
  }

  async getMyEvents(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return ApiResponse.error(res, 'Unauthorized', null, 401);

      const events = await prisma.accidentEvent.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });

      return ApiResponse.success(res, 'Accident events fetched', { events });
    } catch (error: any) {
      return ApiResponse.error(res, 'Failed to fetch events', error.message, 500);
    }
  }
}

export const accidentController = new AccidentController();
