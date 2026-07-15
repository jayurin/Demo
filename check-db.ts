import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  console.log('Users:', await prisma.user.count());
  console.log('Settings:', await prisma.systemSettings.count());
  console.log('Equipment:', await prisma.equipment.count());
}
main().catch(console.error).finally(() => prisma.$disconnect());
