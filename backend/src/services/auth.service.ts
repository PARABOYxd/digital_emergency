import { userRepository } from '../repositories/user.repo';
import jwt from 'jsonwebtoken';
import { config } from '../config/env';
import { v4 as uuidv4 } from 'uuid';
import { smsService } from './sms.service';

// In-memory OTP store: { phone: { otp, expiresAt } }
const otpStore = new Map<string, { otp: string; expiresAt: number }>();

export class AuthService {
  /**
   * Send OTP via SMS
   */
  async sendOtp(phone: string): Promise<{ success: boolean, isNewUser: boolean, otp: string }> {
    const user = await userRepository.findByPhone(phone);
    
    // Generate a 6-digit OTP
    let otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Fixed OTP for test user
    if (phone === "9664029765") {
      otp = "999999";
    }
    
    // Store OTP with 5-minute expiry
    otpStore.set(phone, {
      otp,
      expiresAt: Date.now() + 5 * 60 * 1000 // 5 minutes
    });

    console.log("-----------------------------------------");
    console.log(`🔥 [AUTH] OTP for ${phone}: ${otp} 🔥`); 
    console.log("-----------------------------------------");
    
    const sent = await smsService.sendOtp(phone, otp);
    
    return { success: sent, isNewUser: !user, otp };
  }

  /**
   * Verify OTP and login/register
   */
  async verifyOtpAndLogin(phone: string, otp: string, name?: string) {
    // 1. Check OTP from store
    const stored = otpStore.get(phone);
    
    if (!stored) {
      throw new Error("OTP not found. Please request a new one.");
    }
    
    if (Date.now() > stored.expiresAt) {
      otpStore.delete(phone);
      throw new Error("OTP has expired. Please request a new one.");
    }
    
    if (stored.otp !== otp) {
      throw new Error("Invalid OTP. Please try again.");
    }
    
    // OTP verified — remove from store
    otpStore.delete(phone);
    console.log(`[AUTH] OTP verified for ${phone}`);

    let user = await userRepository.findByPhone(phone);

    // 2. Register if new
    if (!user) {
      if (!name) throw new Error("Name is required for new registration");
      const isTestUser = phone === "9664029765";
      user = await userRepository.create({ 
        phone, 
        name,
        isPremium: isTestUser 
      });
    } else if (phone === "9664029765" && !user.isPremium) {
      // Force premium for existing test user
      user = await userRepository.updatePremiumStatus(user.id, true);
    }

    // 3. Multi-device Logout: Generate fresh sessionId
    const sessionId = uuidv4();
    await userRepository.updateSessionId(user.id, sessionId);

    // 4. Generate Long-lived JWT Token
    const token = jwt.sign(
      { userId: user.id, sessionId }, 
      config.jwtSecret, 
      { expiresIn: '3650d' } // 10 years (Never log out)
    );

    return { 
      user: { ...user, sessionId }, 
      token 
    };
  }
}

export const authService = new AuthService();
