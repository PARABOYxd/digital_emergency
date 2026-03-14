import { Request, Response } from 'express';
import { FEATURES } from '../config/features';
import { ApiResponse } from '../utils/response.util';

export class ConfigController {
  async getFeatures(req: Request, res: Response) {
    return ApiResponse.success(res, 'Features configuration fetched successfully', { features: FEATURES });
  }
}

export const configController = new ConfigController();
