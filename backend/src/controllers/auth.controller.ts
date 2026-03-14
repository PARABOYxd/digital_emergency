import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { ApiResponse } from '../utils/response.util';

export class AuthController {
  
  async requestOtp(req: Request, res: Response) {
    try {
      const { phone } = req.body;
      if (!phone) {
        return res.status(400).json({ error: 'Phone number is required' });
      }

      const { isNewUser, otp } = await authService.sendOtp(phone);
      return ApiResponse.success(res, 'OTP sent successfully', { isNewUser, otp });
    } catch (error: any) {
      console.error('[AUTH ERROR] requestOtp:', error);
      return ApiResponse.error(res, 'Failed to send OTP', error, 500);
    }
  }

  async verifyOtp(req: Request, res: Response) {
    try {
      const { phone, otp, name } = req.body;
      if (!phone || !otp) {
        return res.status(400).json({ error: 'Phone and OTP are required' });
      }

      const { user, token } = await authService.verifyOtpAndLogin(phone, otp, name);
      return ApiResponse.success(res, 'Login successful', { user, token });
    } catch (error: any) {
      if (error.message === "Invalid OTP" || error.message.includes("Name is required")) {
        return ApiResponse.error(res, error.message, error, 400);
      }
      return ApiResponse.error(res, 'Internal server error', error, 500);
    }
  }
}

export const authController = new AuthController();
