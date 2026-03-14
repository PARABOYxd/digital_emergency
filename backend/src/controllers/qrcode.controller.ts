import { Request, Response } from 'express';
import { qrCodeService } from '../services/qrcode.service';
import { AuthRequest } from '../middlewares/auth.middleware';
import { ApiResponse } from '../utils/response.util';

export class QrCodeController {
  
  async getMyQrCode(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return ApiResponse.error(res, 'Unauthorized', null, 401);

      const qrData = await qrCodeService.generateForUser(userId);
      return ApiResponse.success(res, 'QR Code generated successfully', qrData);
    } catch (error: any) {
      return ApiResponse.error(res, 'Failed to generate QR Code', error, 500);
    }
  }
}

export const qrCodeController = new QrCodeController();
