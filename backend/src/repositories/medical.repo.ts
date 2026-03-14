import prisma from '../config/db';
import { Prisma } from '@prisma/client';

export class MedicalProfileRepository {
  async findByUserId(userId: string) {
    return prisma.medicalProfile.findUnique({ where: { userId } });
  }

  async upsert(userId: string, data: Omit<Prisma.MedicalProfileCreateInput, 'user'>) {
    return prisma.medicalProfile.upsert({
      where: { userId },
      update: data,
      create: { ...data, user: { connect: { id: userId } } }
    });
  }
}

export const medicalProfileRepository = new MedicalProfileRepository();
