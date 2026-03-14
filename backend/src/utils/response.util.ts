import { Response } from 'express';

export class ApiResponse {
  /**
   * Send a standardized success response
   */
  static success(res: Response, message: string, data: any = {}, statusCode: number = 200) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
    });
  }

  /**
   * Send a standardized error response
   */
  static error(res: Response, message: string, error?: any, statusCode: number = 500) {
    return res.status(statusCode).json({
      success: false,
      message,
      error: error?.message || error || null,
    });
  }
}
