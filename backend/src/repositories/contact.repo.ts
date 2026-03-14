import prisma from '../config/db';
import { Prisma } from '@prisma/client';

export class EmergencyContactRepository {
  async findByUserId(userId: string) {
    return prisma.emergencyContact.findMany({ where: { userId } });
  }

  async create(userId: string, data: Omit<Prisma.EmergencyContactCreateInput, 'user'>) {
    return prisma.emergencyContact.create({
      data: { ...data, user: { connect: { id: userId } } }
    });
  }

  async delete(id: string, userId: string) {
    // Ensure the contact belongs to the user
    return prisma.emergencyContact.deleteMany({
      where: { id, userId }
    });
  }
}

export const emergencyContactRepository = new EmergencyContactRepository();
