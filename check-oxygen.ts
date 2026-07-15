import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  const eq = await prisma.equipment.findMany({
    where: {
      name: {
        contains: 'ออกซิเจน'
      }
    }
  });
  console.log(JSON.stringify(eq, null, 2));
}
main().catch(console.error).finally(() => prisma.$disconnect());
