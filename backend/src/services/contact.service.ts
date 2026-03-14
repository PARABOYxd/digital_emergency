import { emergencyContactRepository } from '../repositories/contact.repo';
import { userRepository } from '../repositories/user.repo';
import { Prisma } from '@prisma/client';

export class EmergencyContactService {
  async getContacts(userId: string) {
    return emergencyContactRepository.findByUserId(userId);
  }

  async addContact(userId: string, data: Omit<Prisma.EmergencyContactCreateInput, 'user'>) {
    // Validate premium-aware limits
    const user = await userRepository.findById(userId);
    const existing = await emergencyContactRepository.findByUserId(userId);
    
    const limit = user?.isPremium ? 10 : 2;
    if (existing.length >= limit) {
      throw new Error(`${user?.isPremium ? 'Premium' : 'Free'} limit reached (${limit} contacts). Upgrade your plan to add more.`);
    }

    return emergencyContactRepository.create(userId, data);
  }

  async removeContact(userId: string, contactId: string) {
    return emergencyContactRepository.delete(contactId, userId);
  }
}

export const emergencyContactService = new EmergencyContactService();
