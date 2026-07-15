import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  console.log('Transactions:', await prisma.borrowTransaction.count());
  console.log('Payments:', await prisma.paymentTransaction.count());
}
main().catch(console.error).finally(() => prisma.$disconnect());
