import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { ApiResponse } from '../utils/response.util';
import prisma from '../config/db';

export class DocumentController {
  async uploadDocument(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const { title, type, fileUrl } = req.body;

      if (!userId) return ApiResponse.error(res, 'Unauthorized', null, 401);
      if (!title || !fileUrl) {
        return ApiResponse.error(res, 'Title and fileUrl are required', null, 400);
      }

      const document = await prisma.medicalDocument.create({
        data: {
          userId,
          title,
          type: type || 'REPORT',
          fileUrl,
        },
      });

      return ApiResponse.success(res, 'Document uploaded successfully', document);
    } catch (error: any) {
      return ApiResponse.error(res, 'Failed to upload document', error.message, 500);
    }
  }

  async getMyDocuments(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return ApiResponse.error(res, 'Unauthorized', null, 401);

      const documents = await prisma.medicalDocument.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });

      return ApiResponse.success(res, 'Documents fetched', { documents });
    } catch (error: any) {
      return ApiResponse.error(res, 'Failed to fetch documents', error.message, 500);
    }
  }
}

export const documentController = new DocumentController();
