import prisma from '../config/db';
import { Prisma } from '@prisma/client';

export class UserRepository {
  async findByPhone(phone: string) {
    return prisma.user.findUnique({ where: { phone } });
  }

  async findById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  }

  async findByQrId(qrCodeId: string) {
    return prisma.user.findUnique({
      where: { qrCodeId: qrCodeId.toLowerCase() },
      include: {
        medicalProfile: true,
        emergencyContacts: true,
      }
    });
  }

  async create(data: Prisma.UserCreateInput) {
    return prisma.user.create({ data });
  }

  async updateQrId(id: string, qrCodeId: string) {
    return prisma.user.update({
      where: { id },
      data: { qrCodeId }
    });
  }

  async updateLastActive(id: string) {
    return prisma.user.update({
      where: { id },
      data: { lastActiveAt: new Date() }
    });
  }

  async updatePremiumStatus(id: string, isPremium: boolean) {
    return prisma.user.update({
      where: { id },
      data: { isPremium }
    });
  }

  async updateProfile(id: string, data: Partial<Prisma.UserUpdateInput>) {
    return prisma.user.update({
      where: { id },
      data
    });
  }

  async updateSessionId(id: string, sessionId: string | null) {
    return prisma.user.update({
      where: { id },
      data: { sessionId }
    });
  }
}

export const userRepository = new UserRepository();
