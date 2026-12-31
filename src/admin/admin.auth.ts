// const DEFAULT_ADMIN = {
//   email: process.env.DEFAULT_ADMIN_EMAIL as string,
//   password: process.env.DEFAULT_ADMIN_PASSWORD as string,
// };

// export const authenticate = async (email: string, password: string) => {
//   if (email === DEFAULT_ADMIN.email && password === DEFAULT_ADMIN.password) {
//     return Promise.resolve(DEFAULT_ADMIN);
//   }
//   return null;
// };

import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

export const authenticate = async (email: string, password: string) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        email,
        accountStatus: 'ACTIVE',
        role: { in: ['ADMIN', 'SUPER_ADMIN'] },
      },
    });

    if (!user) return null;

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);

    if (!isValidPassword) return null;

    return {
      email: user.email,
      name: user.name,
      id: user.id,
      avatarUrl: user.avatarUrl || undefined,
    };
  } catch (error) {
    console.error('Admin authentication error:', error);
    return null;
  }
};
