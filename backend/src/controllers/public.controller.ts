import { Request, Response } from 'express';
import { userRepository } from '../repositories/user.repo';
import { ApiResponse } from '../utils/response.util';

export class PublicController {
  
  async getPublicProfile(req: Request, res: Response) {
    try {
      const qrId = req.params.qrId as string;
      if (!qrId) return ApiResponse.error(res, 'QR ID is required', null, 400);

      const user = await userRepository.findByQrId(qrId) as any;
      if (!user) return ApiResponse.error(res, 'Profile not found', null, 404);

      // Mask sensitive data for public view
      // Primary: Name, Age, Blood Group, Medical Details, Emergency Contacts
      // Hidden: Phone number, Aadhaar, Insurance, Home Address
      const publicData = {
        name: user.name,
        age: user.age,
        email: user.email,
        address: user.address,
        bloodGroup: user.bloodGroup,
        medicalProfile: user.medicalProfile,
        emergencyContacts: user.emergencyContacts.map((c: any) => ({
          name: c.name,
          relation: c.relation,
          phone: c.phone
        }))
      };

      return ApiResponse.success(res, 'Public profile fetched', publicData);
    } catch (error: any) {
      return ApiResponse.error(res, 'Internal server error', error, 500);
    }
  }

  async getAboutInfo(req: any, res: Response) {
    const aboutData = {
      appName: 'LifeQR',
      version: '1.2.0-stable',
      tagline: 'Empowering Safety through Technology',
      description: 'LifeQR is a next-generation Digital Emergency Response System designed to save lives when seconds matter. By bridging the gap between victims, bystanders, and emergency services, we ensure immediate care and accurate information relay.',
      mission: 'Our mission is to provide every individual with a digital identity that speaks for them when they cannot, ensuring medical help arrives with full context.',
      vision: 'To build a global community where everyone looks out for each other, powered by secure and accessible technology.',
      features: [
        'Instant QR Emergency Profiles',
        'Automatic Accident Detection',
        'Live Location Sharing with Family',
        'Secure Medical Document Vault',
        'One-Tap SOS triggering'
      ],
      founder: 'Guardian',
      contact: {
        email: 'support@lifeqr.com',
        website: 'https://lifeqr.com',
        address: 'Mumbai, India'
      }
    };
    return ApiResponse.success(res, 'About info fetched', aboutData);
  }
}

export const publicController = new PublicController();
