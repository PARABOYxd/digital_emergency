import { userRepository } from '../repositories/user.repo';
import QRCode from 'qrcode';

export class QrCodeService {
  /**
   * Generates a unique short ID and associates it with the user, 
   * then returns a base64 Data URI of the QR code image.
   */
  async generateForUser(userId: string): Promise<{ qrId: string, qrImageUrl: string }> {
    const user = await userRepository.findById(userId);
    if (!user) throw new Error("User not found");

    // If user already has a QR ID, reuse it. Otherwise create a random 8-char hex.
    let qrId = user.qrCodeId;
    if (!qrId) {
      qrId = Math.random().toString(36).substring(2, 10) + Date.now().toString(36).substring(4);
      await userRepository.updateQrId(userId, qrId);
    }

    // The URL that will open when someone scans the LifeQR code
    const publicProfileUrl = `https://herd.app/emergency/${qrId}`;

    // Create Base64 Image
    const qrImageUrl = await QRCode.toDataURL(publicProfileUrl, {
      width: 400,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    return { qrId, qrImageUrl };
  }
}

export const qrCodeService = new QrCodeService();
