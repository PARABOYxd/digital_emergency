import { medicalProfileRepository } from '../repositories/medical.repo';
import { userRepository } from '../repositories/user.repo';
import { Prisma } from '@prisma/client';

export class MedicalProfileService {
  async getProfile(userId: string) {
    const user = await userRepository.findById(userId);
    const profile = await medicalProfileRepository.findByUserId(userId);
    
    return {
      ...(profile || {}),
      bloodGroup: user?.bloodGroup || '',
      age: user?.age || null,
      email: user?.email || '',
      address: user?.address || ''
    };
  }

  async updateProfile(userId: string, data: any) {
    const { bloodGroup, age, email, address, id, userId: _, ...profileData } = data;
    
    // Update fields in User table
    await userRepository.updateProfile(userId, {
      bloodGroup,
      age: age ? parseInt(age.toString()) : null,
      email,
      address
    });

    // Explicitly pick fields for MedicalProfile to avoid Prisma errors
    const medicalData = {
      allergies: profileData.allergies,
      diseases: profileData.diseases,
      currentMedicines: profileData.currentMedicines,
      doctorName: profileData.doctorName,
      doctorPhone: profileData.doctorPhone,
      hospitalPref: profileData.hospitalPref,
    };

    // Update rest in MedicalProfile table
    return medicalProfileRepository.upsert(userId, medicalData);
  }
}

export const medicalProfileService = new MedicalProfileService();
