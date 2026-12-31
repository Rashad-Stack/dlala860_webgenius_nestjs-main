import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  await prisma.user.create({
    data: {
      email: process.env.DEFAULT_ADMIN_EMAIL as string,
      username: 'admin',
      passwordHash: await bcrypt.hash(
        process.env.DEFAULT_ADMIN_PASSWORD as string,
        10,
      ),
      role: 'SUPER_ADMIN',
      name: 'Administrator Account',
      timezone: 'Asia/Dhaka',
      dateOfBirth: new Date('1898-01-01'),
      country: 'Bangladesh',
      studyField: 'Computer Science',
      avatarUrl: process.env.DEFAULT_AVATAR_URL,
      bio: 'Hello, I am Administrator of this platform.',
      accountStatus: 'ACTIVE',
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
