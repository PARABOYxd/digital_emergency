import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { ApiResponse } from '../utils/response.util';
import prisma from '../config/db';

export class LocationController {
  async updateLocation(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const { latitude, longitude } = req.body;

      if (!userId) return ApiResponse.error(res, 'Unauthorized', null, 401);
      if (latitude === undefined || longitude === undefined) {
        return ApiResponse.error(res, 'Latitude and longitude are required', null, 400);
      }

      const location = await prisma.locationShare.upsert({
        where: { userId: userId as string },
        update: { latitude, longitude },
        create: { userId: userId as string, latitude, longitude },
      });

      return ApiResponse.success(res, 'Location updated', location);
    } catch (error: any) {
      return ApiResponse.error(res, 'Failed to update location', error.message, 500);
    }
  }

  async getLiveLocation(req: AuthRequest, res: Response) {
    try {
      const { userId } = req.params;
      const location = await prisma.locationShare.findUnique({
        where: { userId: userId as string },
      });

      if (!location) return ApiResponse.error(res, 'Location not found', null, 404);

      return ApiResponse.success(res, 'Location fetched', location);
    } catch (error: any) {
      return ApiResponse.error(res, 'Failed to fetch location', error.message, 500);
    }
  }
}

export const locationController = new LocationController();
