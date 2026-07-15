import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function clearTransactions() {
  try {
    console.log("Resetting equipment item statuses from 'borrowed' to 'available'...");
    await prisma.equipmentItem.updateMany({
      where: { itemStatus: 'borrowed' },
      data: { itemStatus: 'available' }
    });

    console.log("Recalculating equipment availableQty...");
    const equipments = await prisma.equipment.findMany({
      include: { items: true }
    });

    for (const eq of equipments) {
      const availableQty = eq.items.filter(i => i.itemStatus === 'available').length;
      await prisma.equipment.update({
        where: { id: eq.id },
        data: { availableQty }
      });
    }

    console.log("Deleting all payment transactions...");
    await prisma.paymentTransaction.deleteMany();

    console.log("Deleting all borrow transactions and borrowed items...");
    await prisma.borrowTransaction.deleteMany();

    console.log("Successfully cleared all transactions and restored equipment quantities!");
  } catch (error) {
    console.error("Error clearing transactions:", error);
  } finally {
    await prisma.$disconnect();
  }
}

clearTransactions();
