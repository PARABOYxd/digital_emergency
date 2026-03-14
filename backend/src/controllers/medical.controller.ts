import { Request, Response } from 'express';
import { medicalProfileService } from '../services/medical.service';
import { AuthRequest } from '../middlewares/auth.middleware';
import { ApiResponse } from '../utils/response.util';

export class MedicalProfileController {
  
  async getMyProfile(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return ApiResponse.error(res, 'Unauthorized', null, 401);

      const profile = await medicalProfileService.getProfile(userId);
      return ApiResponse.success(res, 'Profile fetched successfully', { profile });
    } catch (error: any) {
      return ApiResponse.error(res, 'Failed to fetch profile', error, 500);
    }
  }

  async updateMyProfile(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return ApiResponse.error(res, 'Unauthorized', null, 401);

      const updatedProfile = await medicalProfileService.updateProfile(userId, req.body);
      return ApiResponse.success(res, 'Profile updated successfully', { profile: updatedProfile });
    } catch (error: any) {
      return ApiResponse.error(res, 'Failed to update profile', error, 500);
    }
  }
}

export const medicalProfileController = new MedicalProfileController();
