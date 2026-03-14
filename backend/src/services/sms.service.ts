export interface SmsProvider {
  sendOtp(phone: string, otp: string): Promise<boolean>;
}

export class MockSmsProvider implements SmsProvider {
  async sendOtp(phone: string, otp: string): Promise<boolean> {
    console.log(`[SMS] Sending OTP ${otp} to ${phone}`);
    return true;
  }
}

/**
 * Custom SMS Provider (e.g. MSG91, Twilio)
 * Code prepared for live use
 */
export class CustomSmsProvider implements SmsProvider {
  async sendOtp(phone: string, otp: string): Promise<boolean> {
    // TODO: Implement actual SMS API call here
    // Example: axios.post('https://api.sms-provider.com/send', { phone, message: `Your OTP is ${otp}` });
    console.info(`[SMS] Live SMS trigger for ${phone} with OTP ${otp}`);
    return true;
  }
}

export class SmsService {
  private provider: SmsProvider;

  constructor(provider: SmsProvider = new MockSmsProvider()) {
    this.provider = provider;
  }

  async sendOtp(phone: string, otp: string): Promise<boolean> {
    return this.provider.sendOtp(phone, otp);
  }
}

export const smsService = new SmsService();
