import { Response } from 'express';
import { paymentService } from '../services/payment.service';
import { AuthRequest } from '../middlewares/auth.middleware';
import { ApiResponse } from '../utils/response.util';

export class PaymentController {
  
  async createOrder(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const { amount } = req.body;
      if (!userId) return ApiResponse.error(res, 'Unauthorized', null, 401);

      const order = await paymentService.createSubscriptionOrder(userId, amount || 29);
      return ApiResponse.success(res, 'Payment order created', order);
    } catch (error: any) {
      return ApiResponse.error(res, 'Failed to create payment order', error, 500);
    }
  }

  async verify(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

      if (!userId) return ApiResponse.error(res, 'Unauthorized', null, 401);
      
      const result = await paymentService.verifyPayment(
        userId, 
        razorpay_order_id, 
        razorpay_payment_id, 
        razorpay_signature
      );

      return ApiResponse.success(res, 'Subscription activated successfully', result);
    } catch (error: any) {
      return ApiResponse.error(res, 'Payment verification failed', error, 400);
    }
  }
}

export const paymentController = new PaymentController();
