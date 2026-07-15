import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function main() {
  const dbPath = path.join(process.cwd(), 'data', 'db.json');
  if (!fs.existsSync(dbPath)) {
    console.log('No db.json found');
    return;
  }
  const raw = fs.readFileSync(dbPath, 'utf-8');
  const data = JSON.parse(raw);

  console.log('Seeding Users...');
  for (const user of data.users) {
    await prisma.user.upsert({
      where: { id: user.id },
      update: {},
      create: {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
        phone: user.phone,
        citizenId: user.citizenId || null,
        address: user.address || null,
        disabled: user.disabled || false,
      }
    });
  }

  console.log('Seeding Equipment...');
  for (const eq of data.equipment) {
    await prisma.equipment.upsert({
      where: { id: eq.id },
      update: {},
      create: {
        id: eq.id,
        name: eq.name,
        type: eq.type,
        description: eq.description || '',
        depositAmount: eq.depositAmount,
        totalQty: eq.totalQty,
        availableQty: eq.availableQty,
        status: eq.status,
        imageUrl: eq.imageUrl || null,
        items: {
          create: eq.items.map((i: any) => ({
            itemId: i.itemId,
            serialNumber: i.serialNumber,
            itemStatus: i.itemStatus,
            brand: i.brand || null,
            model: i.model || null,
            price: i.price || null,
            notes: i.notes || null,
          }))
        }
      }
    });
  }

  console.log('Seeding Borrow Transactions...');
  for (const tx of data.transactions || []) {
    await prisma.borrowTransaction.upsert({
      where: { id: tx.id },
      update: {},
      create: {
        id: tx.id,
        borrowerId: tx.borrowerId,
        borrowerTitle: tx.borrowerTitle || null,
        borrowerName: tx.borrowerName,
        borrowerLastName: tx.borrowerLastName || null,
        borrowerPhone: tx.borrowerPhone,
        borrowerCitizenId: tx.borrowerCitizenId,
        borrowerAddress: tx.borrowerAddress || null,
        
        patientTitle: tx.patientTitle || null,
        patientName: tx.patientName,
        patientLastName: tx.patientLastName || null,
        patientAge: tx.patientAge ? String(tx.patientAge) : null,
        patientCitizenId: tx.patientCitizenId || null,
        patientPhone: tx.patientPhone || null,
        patientAddress: tx.patientAddress || null,
        patientHealthScheme: tx.patientHealthScheme || null,
        patientProblemStance: tx.patientProblemStance || null,
        patientRequesterType: tx.patientRequesterType || null,
        patientLatitude: tx.patientLatitude ? String(tx.patientLatitude) : null,
        patientLongitude: tx.patientLongitude ? String(tx.patientLongitude) : null,
        patientRelation: tx.patientRelation,
        
        receiverName: tx.receiverName || null,
        receiverPhone: tx.receiverPhone || null,
        receiverDate: tx.receiverDate || null,
        
        lendingStaffName: tx.lendingStaffName || null,
        
        adviceEquipStatus: tx.adviceEquipStatus || false,
        adviceUsage: tx.adviceUsage || false,
        adviceTroubleshoot: tx.adviceTroubleshoot || false,
        adviceReturn: tx.adviceReturn || false,
        
        staffId: tx.staffId,
        staffName: tx.staffName,
        
        borrowDate: tx.borrowDate,
        dueDate: tx.dueDate,
        returnDate: tx.returnDate || null,
        returnStaffId: tx.returnStaffId || null,
        returnStaffName: tx.returnStaffName || null,
        
        status: tx.status,
        depositPaid: tx.depositPaid,
        depositStatus: tx.depositStatus,
        
        financeReceiptNo: tx.financeReceiptNo || null,
        financeStaffId: tx.financeStaffId || null,
        financeStaffName: tx.financeStaffName || null,
        refundReceiptNo: tx.refundReceiptNo || null,
        
        conditionAtReturn: tx.conditionAtReturn || null,
        fineAmount: tx.fineAmount || null,
        fineDetails: tx.fineDetails || null,
        refundAmount: tx.refundAmount || null,
        
        returnAppointmentDate: tx.returnAppointmentDate || null,
        returnAppointmentNotes: tx.returnAppointmentNotes || null,
        notes: tx.notes || null,

        items: {
          create: tx.items.map((i: any) => ({
            equipmentId: i.equipmentId,
            itemId: i.itemId,
            name: i.name,
            serialNumber: i.serialNumber,
            deposit: i.deposit,
          }))
        }
      }
    });
  }

  console.log('Seeding Payment Transactions...');
  for (const p of data.payments || []) {
    await prisma.paymentTransaction.upsert({
      where: { id: p.id },
      update: {},
      create: {
        id: p.id,
        borrowId: p.borrowId,
        borrowerName: p.borrowerName,
        type: p.type,
        amount: p.amount,
        date: p.date,
        staffId: p.staffId,
        staffName: p.staffName,
        receiptNo: p.receiptNo,
        paymentMethod: p.paymentMethod,
        notes: p.notes || null,
      }
    });
  }

  if (data.settings) {
    console.log('Seeding Settings...');
    await prisma.systemSettings.upsert({
      where: { id: 1 },
      update: {},
      create: {
        id: 1,
        systemName: data.settings.systemName,
        systemSubName: data.settings.systemSubName || null,
        systemLogo: data.settings.systemLogo,
        contractTerms: data.settings.contractTerms,
        paperSize: data.settings.paperSize || 'A4',
        orgLatitude: data.settings.orgLatitude || 17.272183,
        orgLongitude: data.settings.orgLongitude || 101.127814,
      }
    });
  }
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
