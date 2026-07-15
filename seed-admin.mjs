
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
(async () => {
  try {
    await prisma.user.upsert({
      where: { username: 'admin' },
      update: { password: 'admin', role: 'admin' },
      create: {
        id: 'u-1',
        username: 'admin',
        password: 'admin',
        name: 'ºŸÈ¥Ÿ·≈√–∫∫',
        role: 'admin',
        phone: '080-000-0000',
        disabled: false
      }
    });
    console.log('Admin user seeded locally.');
  } catch(e) {
    console.error(e);
  } finally {
    await prisma.$disconnect();
  }
})();

