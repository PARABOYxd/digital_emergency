import { Response } from 'express';
import { sosService } from '../services/sos.service';
import { AuthRequest } from '../middlewares/auth.middleware';
import { ApiResponse } from '../utils/response.util';

export class SosController {
  
  async trigger(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const { latitude, longitude } = req.body;

      if (!userId) return ApiResponse.error(res, 'Unauthorized', null, 401);
      
      const result = await sosService.triggerSos(userId, { 
        latitude: latitude || 0, 
        longitude: longitude || 0 
      });
      return ApiResponse.success(res, 'SOS Alert sent to contacts', result);
    } catch (error: any) {
      return ApiResponse.error(res, 'Failed to trigger SOS', error, 500);
    }
  }
}

export const sosController = new SosController();
