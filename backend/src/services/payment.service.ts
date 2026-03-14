import Razorpay from 'razorpay';
import crypto from 'crypto';
import { config } from '../config/env';
import { userRepository } from '../repositories/user.repo';

export class PaymentService {

  // Lazily initialize Razorpay only when needed (prevents startup crash if keys are empty)
  private getRazorpay(): Razorpay {
    if (!config.razorpay.keyId) {
      throw new Error('Razorpay key_id is not configured in .env');
    }
    return new Razorpay({
      key_id: config.razorpay.keyId,
      key_secret: config.razorpay.keySecret,
    });
  }

  /**
   * Create a new order for a subscription
   */
  async createSubscriptionOrder(userId: string, amount: number = 29) {
    const razorpay = this.getRazorpay();
    const options = {
      amount: amount * 100, // Amount in paise (e.g. ₹29.00 = 2900)
      currency: 'INR',
      receipt: `sub_${userId}_${Date.now()}`,
    };
    const order = await razorpay.orders.create(options);
    return order;
  }

  /**
   * Verify payment signature and update user premium status
   */
  async verifyPayment(
    userId: string,
    razorpayOrderId: string,
    razorpayPaymentId: string,
    razorpaySignature: string
  ) {
    const body = razorpayOrderId + '|' + razorpayPaymentId;
    const expectedSignature = crypto
      .createHmac('sha256', config.razorpay.keySecret)
      .update(body.toString())
      .digest('hex');

    const isAuthentic = expectedSignature === razorpaySignature;

    if (isAuthentic) {
      await userRepository.updatePremiumStatus(userId, true);
      return { success: true };
    } else {
      throw new Error('Invalid payment signature');
    }
  }
}

export const paymentService = new PaymentService();
