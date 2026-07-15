import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  const eq = await prisma.equipment.findMany();
  console.log(JSON.stringify(eq.map(e => ({id: e.id, name: e.name, status: e.status})), null, 2));
}
main().catch(console.error).finally(() => prisma.$disconnect());
