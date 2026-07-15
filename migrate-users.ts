import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  await prisma.user.deleteMany({ where: { role: 'borrower' } });
  console.log('Deleted borrowers');
  
  const admin = await prisma.user.findUnique({ where: { username: 'admin' } });
  if (admin && !admin.password) {
    await prisma.user.update({ where: { username: 'admin' }, data: { password: 'admin' } });
    console.log('Admin password set to admin');
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
