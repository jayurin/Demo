/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Database, Key, Server, HelpCircle } from 'lucide-react';

export default function SchemaView() {
  const prismaSchemaCode = `// ------------------ Schema การจองและยืมคืนอุปกรณ์ ------------------
// ดัดแปลงสำหรับการทำงานร่วมกับฐานข้อมูล PostgreSQL / MySQL จากของเดิม
// สำนักงานหลัก: ศูนย์ยืมคืนอุปกรณ์ทางการแพทย์ โรงพยาบาลสมเด็จพระยุพราชด่านซ้าย

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

/// 1. ตารางสิทธิ์และข้อมูลผู้ใช้ทั้งหมด (รวมแอดมิน, พนักงาน และผู้ยืม)
model User {
  id           String             @id @default(uuid())
  username     String             @unique
  name         String             // ชื่อ-นามสกุล จริง
  role         UserRole           @default(BORROWER) // ADMIN | STAFF | FINANCE | BORROWER
  phone        String             
  citizenId    String?            @unique // เลขบัตรประจำตัวประชาชน สำหรับผู้กู้ยืม
  address      String?            // ที่อยู่อาศัยในการวางติดตั้งเครื่อง
  createdAt    DateTime           @default(now())
  updatedAt    DateTime           @updatedAt

  // ความสัมพันธ์
  borrows      BorrowTransaction[] @relation("BorrowerTransactions")
  staffBorrows BorrowTransaction[] @relation("StaffVerified")
  financeBills PaymentTransaction[]
}

enum UserRole {
  ADMIN
  STAFF
  FINANCE
  BORROWER
}

/// 2. ตารางโมเดลอุปกรณ์หลักทางการแพทย์ (Inventory)
model Equipment {
  id            String             @id // เช่น EQ-BED-01, EQ-OXY-05
  name          String             // เช่น เครื่องผลิตออกซิเจน 5 ลิตร
  type          String             // เช่น เตียงนอน, เครื่องผลิต, รถเข็น
  description   String?            // คู่อธิบายและข้อควรระวัง
  depositAmount Decimal            @db.Decimal(10, 2) // เงินค้ำประกันสำหรับการยื่นกู้
  status        EquipmentStatus    @default(ACTIVE)   // ACTIVE | MAINTENANCE
  createdAt     DateTime           @default(now())
  updatedAt     DateTime           @updatedAt

  // ความสัมพันธ์ย่อยแยกรายชิ้น (Serialized barcodes)
  items         EquipmentItem[]
}

enum EquipmentStatus {
  ACTIVE
  MAINTENANCE
}

/// 3. ตารางรหัสซีเรียลเครื่องเดี่ยวแยกตามชิ้นย่อย (Barcode levels)
model EquipmentItem {
  itemId       String             @id // เช่น EQ-BED-01-001
  serialNumber String             @unique // บาร์โค้ดสลักหลังเครื่อง
  equipmentId  String
  equipment    Equipment          @relation(fields: [equipmentId], references: [id], onDelete: Cascade)
  itemStatus   ItemStatus         @default(AVAILABLE) // AVAILABLE | BORROWED | REPAIR
  notes        String?            // สภาพทั่วไปของเครื่อง
  updatedAt    DateTime           @updatedAt

  // ความเกี่ยวข้องกับธุรกรรมยืม
  borrowItems  BorrowedItem[]
}

enum ItemStatus {
  AVAILABLE
  BORROWED
  REPAIR
}

/// 4. ตารางบันทึกการทำสัญญายืมออฟไลน์ (Master contract table)
model BorrowTransaction {
  id               String             @id // รูปแบบสัญญาเช่น BR-2605-0001
  borrowerId       String
  borrower         User               @relation("BorrowerTransactions", fields: [borrowerId], references: [id])
  borrowerName     String             // เก็บสแนปช็อตป้องกันข้อมูลเปลี่ยนประวัติภายหลัง
  borrowerPhone    String
  borrowerCitizenId String
  patientName      String             // ชื่อผู้ป่วยหลักที่ใช้งานจริง
  patientRelation  String             // ความสัมพันธ์ เช่น บิดา, มารดา, บุตร
  
  // พนักงานบันทึกกู้
  staffId          String
  staff            User               @relation("StaffVerified", fields: [staffId], references: [id])
  staffName        String

  // รายการอุปกรณ์คลังที่อยู่ภายใต้สัญญานี้
  items            BorrowedItem[]

  // วันเวลาในการทำระบบสัญญายืม
  borrowDate       DateTime           @default(now())
  dueDate          DateTime           // วันกำหนดสลักในสัญญาต้องคืนเครื่อง
  returnDate       DateTime?          // วันเวลามาทำรายการส่งคืนจริง
  returnStaffId    String?
  returnStaffName  String?

  status           TransactionStatus  @default(PENDING_PAYMENT) // PENDING_PAYMENT | BORROWED | RETURNED | CANCELED
  
  // สรุปยอดเงินคำนวณมัดจำทางการเงิน
  depositPaid      Decimal            @db.Decimal(10, 2) @default(0.00)
  depositStatus    DepositStatus      @default(PENDING) // PENDING | PAID | FINED_DEDUCTED | REFUNDED
  financeReceiptNo String?            // เลขใบเสร็จรับเงินมัดจำรับคลัง
  financeStaffId   String?
  financeStaffName String?
  refundReceiptNo  String?

  // ข้อมูลตรวจสอบประเมินผลเครื่องตอนคืนคลัง
  conditionAtReturn ReturnCondition?   // GOOD | DAMAGED_MINOR | DAMAGED_MAJOR
  fineAmount       Decimal?           @db.Decimal(10, 2) @default(0.00)
  fineDetails      String?            // สาเหตุของสภาพเครื่องเสียหายหักเงินปรับ
  refundAmount     Decimal?           @db.Decimal(10, 2) @default(0.00)
  
  // ความสัมพันธ์ใบนำจ่ายการจ่ายเงินจริง
  payments         PaymentTransaction[]
}

enum TransactionStatus {
  PENDING_PAYMENT
  BORROWED
  RETURNED
  CANCELED
}

enum DepositStatus {
  PENDING
  PAID
  FINED_DEDUCTED
  REFUNDED
}

enum ReturnCondition {
  GOOD
  DAMAGED_MINOR
  DAMAGED_MAJOR
}

/// 5. ตารางตัวเชื่อมรายการอุปกรณ์คัดเลือกของสัญญายืม (Line Items Bridge)
model BorrowedItem {
  id               String             @id @default(uuid())
  transactionId    String
  transaction      BorrowTransaction  @relation(fields: [transactionId], references: [id], onDelete: Cascade)
  equipmentId      String
  itemId           String             // บาร์โค้ดเครื่องที่กู้ไปจริง
  equipmentItem    EquipmentItem      @relation(fields: [itemId], references: [itemId])
  name             String             // ยี่ห้อชื่อผลิตภัณฑ์ขณะสแนปช็อต
  serialNumber     String             // เลขซีเรียลนัมเบอร์
  deposit          Decimal            @db.Decimal(10, 2) // ทุนมัดจำเครื่อง
}

/// 6. ตารางบันทึกกระแสบัญชีรับจ่าย มัดจำ/ค่าปรับ (Financial bookkeeping)
model PaymentTransaction {
  id               String             @id // เลขที่ใบสำคัญใบเสร็จ REC-xxxx / REF-xxxx
  borrowId         String
  transaction      BorrowTransaction  @relation(fields: [borrowId], references: [id])
  borrowerName     String
  type             PaymentType        // DEPOSIT_PAYMENT | DEPOSIT_REFUND | FINE_PAYMENT
  amount           Decimal            @db.Decimal(10, 2)
  date             DateTime           @default(now())
  staffId          String
  staff            User               @relation(fields: [staffId], references: [id])
  staffName        String
  paymentMethod    PaymentMethod      @default(TRANSFER) // CASH | TRANSFER
  notes            String?
}

enum PaymentType {
  DEPOSIT_PAYMENT
  DEPOSIT_REFUND
  FINE_PAYMENT
}

enum PaymentMethod {
  CASH
  TRANSFER
}
`;

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs space-y-6">
      
      {/* Intro of relational modeling */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-50 pb-4">
        <div>
          <h3 className="font-extrabold text-base text-slate-800 flex items-center gap-2">
            <Database className="w-5 h-5 text-sky-600 animate-pulse" />
            โครงสร้างสถาปัตยกรรมฐานข้อมูลระดับโปรดักชัน (Prisma Schema)
          </h3>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            ตารางและโมเดลความสัมพันธ์ของระบบจัดการคลัง ยืม-คืน ชำระเงินมัดจำ และปรับอุปกรณ์การแพทย์ โรงพยาบาลสมเด็จพระยุพราชด่านซ้าย
          </p>
        </div>

        <div className="flex items-center gap-2 p-2 bg-slate-50 border border-slate-200/50 rounded-lg text-[10px] text-slate-500 font-semibold shrink-0">
          <Server className="w-4 h-4 text-sky-500" />
          <span>PostgreSQL 15 / Prisma v5 compatible</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Schema highlights column */}
        <div className="lg:col-span-4 space-y-4">
          
          <div className="p-4 bg-sky-50 text-sky-950 font-bold rounded-xl space-y-2.5 border border-sky-100">
            <h4 className="text-xs font-bold text-sky-900 uppercase tracking-wider flex items-center gap-1">
              <Key className="w-4 h-4 text-sky-600" /> ไฮไลท์การดัดแปลงและการเชื่อมโยง
            </h4>
            
            <ul className="text-[11px] space-y-2 list-disc pl-4 font-semibold text-slate-700 leading-relaxed">
              <li>
                <strong className="text-slate-900">การเก็บ Snapshot ชื่อผู้รับ:</strong> ตารางลูกยืมรักษาฟอร์ซฟิลด์ชื่อ และเบอร์ในวันทำสัญญา เพื่อป้องกันเมื่อมีการแก้ไขตารางทะเบียนทะเบียนราษฎร์หลักในอนาคต ทำให้ข้อมูลบนสัญญาออฟไลน์พิมพ์จริงไม่คลาดเคลื่อน
              </li>
              <li>
                <strong className="text-slate-900">ย่อยสลาย Serial Tracking:</strong> อลูมิเนียมหรือแกนเหล็กอุปกรณ์ชิ้นเดียวกัน มีสถานะหลักแยกรายพาสตัว (Item Status) ทำให้ระบบคำนวณว่างคงคลังของอุปกรณ์ชนิดเดียวกันได้แบบเรียลไทม์
              </li>
              <li>
                <strong className="text-slate-900">หลักจ่ายเงินมัดจำ (Two-phase checks):</strong> สัญญาที่ยื่นขอยืมออนไลน์จะไม่สามารถปล่อยออกไปใช้งานได้จนกว่าตาราง <code className="font-mono text-indigo-700 bg-indigo-50 px-1 py-0.5 rounded">PaymentTransaction</code> จะบันทึกใบเสร็จมัดจำสมบูรณ์ ปกป้องรอยรั่วอุปกรณ์รั่วไหลอย่างไร้มัดจำยืนยัน
              </li>
            </ul>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200/50 rounded-xl space-y-2 text-xs">
            <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-slate-500" /> คำแนะนำใช้งานฐานข้อมูลจริง
            </h4>
            <p className="text-slate-500 text-[11px] leading-relaxed">
              สคริปต์นี้เขียนด้วยภาษา Prisma Schema ซึ่งใช้งานง่ายมาก สามารถนำไปใส่ในโฟลเดอร์ <code className="font-mono bg-white px-1 border rounded">prisma/schema.prisma</code> ของ Next.js หรือ NestJS เพื่อทำคำสั่ง <code className="font-mono text-rose-600 bg-rose-50 px-1 rounded">npx prisma db push</code> ขึ้น PostgreSQL ได้สมบูรณ์แบบทันทีเกรดโรงพยาบาลมืออาชีพ!
            </p>
          </div>

        </div>

        {/* Code representation block */}
        <div className="lg:col-span-8 border border-slate-150 rounded-xl overflow-hidden shadow-2xs">
          <div className="bg-slate-900 text-slate-400 text-[11px] font-mono p-3 px-4 border-b border-slate-800 flex justify-between items-center">
            <span>prisma/schema.prisma</span>
            <span className="text-[10px] text-sky-400 font-bold bg-sky-950/40 px-2 py-0.5 rounded-sm">Thai Comments Certified</span>
          </div>
          <pre className="bg-slate-950 text-sky-300 p-4 font-mono text-xs overflow-x-auto max-h-[480px] leading-relaxed">
            <code>{prismaSchemaCode}</code>
          </pre>
        </div>

      </div>

    </div>
  );
}
