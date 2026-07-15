-- MySQL dump 10.13  Distrib 5.7.32, for Linux (x86_64)
--
-- Host: localhost    Database: medlend_v1
-- ------------------------------------------------------
-- Server version	5.7.32

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `borrow_transactions`
--

DROP TABLE IF EXISTS `borrow_transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `borrow_transactions` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `borrowerId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `borrowerTitle` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `borrowerName` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `borrowerLastName` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `borrowerPhone` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `borrowerCitizenId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `borrowerAddress` text COLLATE utf8mb4_unicode_ci,
  `patientTitle` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `patientName` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `patientLastName` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `patientAge` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `patientCitizenId` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `patientPhone` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `patientAddress` text COLLATE utf8mb4_unicode_ci,
  `patientHealthScheme` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `patientProblemStance` text COLLATE utf8mb4_unicode_ci,
  `patientRequesterType` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `patientLatitude` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `patientLongitude` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `patientRelation` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `receiverName` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receiverPhone` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receiverDate` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `lendingStaffName` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `adviceEquipStatus` tinyint(1) NOT NULL DEFAULT '0',
  `adviceUsage` tinyint(1) NOT NULL DEFAULT '0',
  `adviceTroubleshoot` tinyint(1) NOT NULL DEFAULT '0',
  `adviceReturn` tinyint(1) NOT NULL DEFAULT '0',
  `staffId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `staffName` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `borrowDate` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `dueDate` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `returnDate` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `returnStaffId` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `returnStaffName` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `depositPaid` decimal(10,2) NOT NULL,
  `depositStatus` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `financeReceiptNo` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `financeStaffId` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `financeStaffName` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `refundReceiptNo` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `conditionAtReturn` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fineAmount` decimal(10,2) DEFAULT NULL,
  `fineDetails` text COLLATE utf8mb4_unicode_ci,
  `refundAmount` decimal(10,2) DEFAULT NULL,
  `returnAppointmentDate` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `returnAppointmentNotes` text COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `borrow_transactions`
--

LOCK TABLES `borrow_transactions` WRITE;
/*!40000 ALTER TABLE `borrow_transactions` DISABLE KEYS */;
INSERT INTO `borrow_transactions` VALUES ('BR-2026-0001','0951828419','นาง','สมัย','อินเจริญ','0951828419','x-xxxx-xxxxx-xx-x','138 ม.9 บ้านอิปุ่ม ต.อิปุ่ม อ.ด่านซ้าย จ.เลย','นาย','จันทร์','อินเจริญ','60','3420900687716','0951828419','138 ม.9 บ้านอิปุ่ม ต.อิปุ่ม อ.ด่านซ้าย จ.เลย','สิทธิบัตรทอง (UC)','-','ผู้ป่วย','17.125724','101.268675','ภรรยา','นางสมัย อินเจริญ','0951828419','2026-06-10','นายเดชา สายบุญตั้ง',1,1,1,1,'u-1','นายเดชา สายบุญตั้ง','2026-06-10','2026-11-11',NULL,NULL,NULL,'borrowed',6000.00,'paid','REC-2026-9213','u-1','นายเดชา สายบุญตั้ง',NULL,NULL,NULL,NULL,NULL,'','','รพร.6515-003-410279.11'),('BR-2026-0002','x-xxxx-xxxxx-xx-x','นางสาว','พิมพิลา','ศรีบุรินทร์','0828443346','x-xxxx-xxxxx-xx-x','334 ม.3 บ้านนาเจียง ต.โคกงาม อ.ด่านซ้าย จ.เลย','นาย','พิพัฒน์','วังคีรี','60','5420590004511','08278443346','334 ม.3 บ้านนาเจียง ต.โคกงาม อ.ด่านซ้าย จ.เลย','สิทธิบัตรทอง (UC)','ไม่ระบุ','ผู้ป่วย','17.375965','101.223933','ตนเอง','นางสาวพิมพิลา ศรีบุรินทร์','0828443346','2026-06-10','นายเดชา สายบุญตั้ง',1,1,1,1,'u-1','นายเดชา สายบุญตั้ง','2026-06-10','2026-11-08',NULL,NULL,NULL,'borrowed',6000.00,'paid','REC-2026-9673','u-1','นายเดชา สายบุญตั้ง',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),('BR-2026-0003','x-xxxx-xxxxx-xx-x','นาย','ไสว','กาปั่น','0810031068','x-xxxx-xxxxx-xx-x','40 ม.3 บ้านนาดี ต.นาดี อ.ด่านซ้าย จ.เลย					','นาง','รำไพ','ศรีบุตรตา','50','3420500324647','0810031068','40 ม.3 บ้านนาดี ต.นาดี อ.ด่านซ้าย จ.เลย','สิทธิบัตรทอง (UC)','ผู้พิการ','ผู้พิการ','17.383658','101.156001','ตนเอง','นายไสว กาปั่น','0810031068','2026-06-10','นายเดชา สายบุญตั้ง',1,1,1,1,'u-1','นายเดชา สายบุญตั้ง','2026-06-10','2026-11-02',NULL,NULL,NULL,'borrowed',6000.00,'paid','REC-2026-9721','u-1','นายเดชา สายบุญตั้ง',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),('BR-2026-0004','x-xxxx-xxxxx-xx-x','นาง','สถิตย์ ','เสนานุช','0931704564','x-xxxx-xxxxx-xx-x','11 ม.2 บ้านนาหอ ต.นาหอ อ.ด่านซ้าย จ.เลย','นาย','สันทัด','เสนานุช','28','1420500040758','0931704564','11 ม.2 บ้านนาหอ ต.นาหอ อ.ด่านซ้าย จ.เลย','สิทธิบัตรทอง (UC)','ไม่ระบุ','ผู้ป่วย','17.325786','101.148319','ตนเอง','นางสถิตย์  เสนานุช','0931704564','2026-06-10','นายเดชา สายบุญตั้ง',1,1,1,1,'u-1','นายเดชา สายบุญตั้ง','2026-06-10','2026-11-11',NULL,NULL,NULL,'borrowed',8000.00,'paid','REC-2026-8369','u-1','นายเดชา สายบุญตั้ง',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),('BR-2026-0005','3420500080861','นาง','วิภาวี','วังคำ','0650984905','3420500080861','39 ม.5 บ้านเก่า ต.นาหอ อ.ด่านซ้าย จ.เลย 42120','นาง','สุดใจ','วังคำ','92','3420500080853','0650984905','39 หมู่ 5 บ้านเก่า  ต.นาหอ อ.ด่านซ้าย จ.เลย 42120','สิทธิบัตรทอง (UC)','มีปัญหาโรคปอด','ผู้สูงอายุ','17.344031','101.146642','บุตร','นางวิภาวี วังคำ','0650984905','2026-06-11','นายเดชา สายบุญตั้ง',1,1,1,1,'u-1','นายเดชา สายบุญตั้ง','2026-06-11','2026-09-11',NULL,NULL,NULL,'borrowed',6000.00,'paid','REC-2026-2194','u-1','นายเดชา สายบุญตั้ง',NULL,NULL,NULL,NULL,NULL,'','','');
/*!40000 ALTER TABLE `borrow_transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `borrowed_items`
--

DROP TABLE IF EXISTS `borrowed_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `borrowed_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `equipmentId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `itemId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `serialNumber` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `deposit` decimal(10,2) NOT NULL,
  `transactionId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  KEY `borrowed_items_transactionId_fkey` (`transactionId`),
  CONSTRAINT `borrowed_items_transactionId_fkey` FOREIGN KEY (`transactionId`) REFERENCES `borrow_transactions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `borrowed_items`
--

LOCK TABLES `borrowed_items` WRITE;
/*!40000 ALTER TABLE `borrowed_items` DISABLE KEYS */;
INSERT INTO `borrowed_items` VALUES (14,'EQ-เคร-540','O-011','เครื่องผลิตออกซิเจน ขนาด 5 ลิตร','OXY-69011',6000.00,'BR-2026-0001'),(15,'EQ-เคร-540','O-012','เครื่องผลิตออกซิเจน ขนาด 5 ลิตร','OXY-69012',6000.00,'BR-2026-0002'),(16,'EQ-เคร-540','O-001','เครื่องผลิตออกซิเจน ขนาด 5 ลิตร','OXY-69001',6000.00,'BR-2026-0003'),(17,'EQ-เคร-540','O-002','เครื่องผลิตออกซิเจน ขนาด 5 ลิตร','OXY-69002',6000.00,'BR-2026-0004'),(18,'EQ-เคร-382','S-001','เครื่องดูดเสมหะ','SEC-69001',2000.00,'BR-2026-0004'),(20,'EQ-เคร-540','O-014','เครื่องผลิตออกซิเจน ขนาด 5 ลิตร','OXY-69014',6000.00,'BR-2026-0005');
/*!40000 ALTER TABLE `borrowed_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `equipment_items`
--

DROP TABLE IF EXISTS `equipment_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `equipment_items` (
  `itemId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `serialNumber` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `itemStatus` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `brand` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `model` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `price` decimal(10,2) DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `equipmentId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`itemId`),
  KEY `equipment_items_equipmentId_fkey` (`equipmentId`),
  CONSTRAINT `equipment_items_equipmentId_fkey` FOREIGN KEY (`equipmentId`) REFERENCES `equipments` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `equipment_items`
--

LOCK TABLES `equipment_items` WRITE;
/*!40000 ALTER TABLE `equipment_items` DISABLE KEYS */;
INSERT INTO `equipment_items` VALUES ('B-001','BED-69001','available','','',1000.00,'','EQ-ที่-219'),('B1-001','BE1-69001','available','','',3000.00,'','EQ-เตี-914'),('E-001','EXE-69001','available','','',100.00,'','EQ-จัก-327'),('N-001','NEB-69001','available','','',100.00,'','EQ-ชุด-286'),('O-001','OXY-69001','borrowed','Yuwell','BF-5aw',20500.00,'DCP-6515-003-4102/69.01','EQ-เคร-540'),('O-002','OXY-69002','borrowed','Yuwell','BF-5aw',20500.00,'DCP-6515-003-4102/69.02','EQ-เคร-540'),('O-003','OXY-69003','available','Yuwell','BF-5aw',20500.00,'DCP-6515-003-4102/69.03','EQ-เคร-540'),('O-004','OXY-69004','available','Yuwell','BF-5aw',20500.00,'DCP-6515-003-4102/69.04','EQ-เคร-540'),('O-005','OXY-69005','available','Yuwell','BF-5aw',20500.00,'DCP-6515-003-4102/69.05','EQ-เคร-540'),('O-006','OXY-69006','available','Yuwell','',20500.00,'DCP-6515-003-4102/69.06','EQ-เคร-540'),('O-007','OXY-69007','available','Yuwell','',20500.00,'DCP-6515-003-4102/69.07','EQ-เคร-540'),('O-008','OXY-69008','available','Yuwell','',20500.00,'DCP-6515-003-4102/69.08','EQ-เคร-540'),('O-009','OXY-69009','available','Yuwell','',20500.00,'DCP-6515-003-4102/69.09','EQ-เคร-540'),('O-010','OXY-69010','available','Yuwell','',20500.00,'DCP-6515-003-4102/69.10','EQ-เคร-540'),('O-011','OXY-69011','borrowed','','',NULL,'รพร.6515-003-410279.11','EQ-เคร-540'),('O-012','OXY-69012','borrowed','','',NULL,'รพร.ไม่มีเลขทะเบียน-1','EQ-เคร-540'),('O-013','OXY-69013','available','','',NULL,'รพร.ไม่มีเลขทะเบียน-2','EQ-เคร-540'),('O-014','OXY-69014','borrowed','','',NULL,'รพร.6515-003-4103/64.10','EQ-เคร-540'),('P-001','PRE-69001','available','','',4000.00,'','EQ-PRE-777'),('S-001','SEC-69001','borrowed','','',2000.00,'','EQ-เคร-382'),('T-001','T40-69001','available','','',1000.00,'','EQ-ถัง-982'),('TQ-001','T05-69001','available','','',500.00,'','EQ-ถัง-734'),('W-001','WHE-69001','available','','',2000.00,'','EQ-รถเ-761'),('W-002','WHE-69002','available','','',2000.00,'','EQ-รถเ-761');
/*!40000 ALTER TABLE `equipment_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `equipments`
--

DROP TABLE IF EXISTS `equipments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `equipments` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `depositAmount` decimal(10,2) NOT NULL,
  `totalQty` int(11) NOT NULL,
  `availableQty` int(11) NOT NULL,
  `status` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `imageUrl` longtext COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `equipments`
--

LOCK TABLES `equipments` WRITE;
/*!40000 ALTER TABLE `equipments` DISABLE KEYS */;
INSERT INTO `equipments` VALUES ('EQ-PRE-777','Presure Gauge	','Presure Gauge','เกจ์ออกซิเจน',4000.00,1,1,'active','https://cdn.shopify.com/s/files/1/0577/0801/9878/files/pressure_gauge_01f71bd5-b516-47ef-9027-01d8c2df4e13.png?v=1654679455'),('EQ-จัก-327','จักรยานออกกำลังกายมินิ','จักรยานออกกำลังกายมินิ','จักรยานออกกำลังกายมินิ',100.00,1,1,'active','https://i.ebayimg.com/images/g/438AAeSwPFxoYb6L/s-l1600.webp'),('EQ-ชุด-286','ชุดพ่นยา','ชุดพ่นยา','อุปกรณ์ทางการแพทย์ที่เปลี่ยนยาขยายหลอดลมชนิดน้ำให้กลายเป็นละอองฝอย เพื่อให้ผู้ป่วยสูดดมเข้าสู่ปอดได้โดยตรง ช่วยบรรเทาอาการหอบหืดเฉียบพลัน',100.00,1,1,'active','https://down-th.img.susercontent.com/file/th-11134207-7qukz-lhct6kw1xvxw93.webp'),('EQ-ถัง-734','ถังออกซิเจน ขนาดเล็ก','ถังออกซิเจนขนาดเล็ก','ถังอ๊อกซิเจนทางการแพทย์ ขนาด 0.5Q',1000.00,1,1,'active','https://down-th.img.susercontent.com/file/318308ecd927cfa1c614890e51c05bb4@resize_w450_nl.webp'),('EQ-ถัง-982','ถังออกซิเจนขนาดใหญ่','ถังออกซิเจนขนาดใหญ่','ถังออกซิเจน ขนาด 40 ลิตร (หรือขนาด 6 คิว)',1000.00,1,1,'active','https://down-th.img.susercontent.com/file/47f289baabb5662c71a00069c1a6f6b3.webp'),('EQ-ที่-219','ที่่นอนลม','ที่นอนลม','ที่นอนลมป้องกันแผลกดทับ',1000.00,1,1,'active','https://down-th.img.susercontent.com/file/3d02b0042b3bbae61d9b264eb9211a98.webp'),('EQ-รถเ-761','รถเข็นนั่่ง','รถเข็นนั่ง','รถเข็นนั่ง (Wheelchair)',2000.00,2,2,'active','https://down-th.img.susercontent.com/file/th-11134207-7r98t-lv8dx3g8mvw3e5.webp'),('EQ-เคร-382','เครื่องดูดเสมหะ','เครื่องดูดเสมหะ','',2000.00,1,0,'active','https://down-th.img.susercontent.com/file/23d05a3be9a6c2382d1e201cbbc25362@resize_w450_nl.webp'),('EQ-เคร-540','เครื่องผลิตออกซิเจน ขนาด 5 ลิตร','เครื่องผลิตออกซิเจน','เครื่องผลิต ออกซิเจน',6000.00,14,9,'active','https://down-th.img.susercontent.com/file/38f42db0ff80bda401096f46b86b6dee@resize_w450_nl.webp'),('EQ-เตี-914','เตียงปรับระดับ 1 ไก','เตียงผู้ป่วย','เตียงผู้ป่วยแบบมือหมุน 1 ไก\n',3000.00,1,1,'active','https://image.makewebcdn.com/makeweb/m_1200x600/Pw2uOe4FD/DefaultData/ps01pp.png');
/*!40000 ALTER TABLE `equipments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payment_transactions`
--

DROP TABLE IF EXISTS `payment_transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `payment_transactions` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `borrowId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `borrowerName` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `date` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `staffId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `staffName` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `receiptNo` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `paymentMethod` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`),
  KEY `payment_transactions_borrowId_fkey` (`borrowId`),
  CONSTRAINT `payment_transactions_borrowId_fkey` FOREIGN KEY (`borrowId`) REFERENCES `borrow_transactions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payment_transactions`
--

LOCK TABLES `payment_transactions` WRITE;
/*!40000 ALTER TABLE `payment_transactions` DISABLE KEYS */;
INSERT INTO `payment_transactions` VALUES ('REC-2026-2194','BR-2026-0005','วิภาวี','deposit_payment',6000.00,'2026-06-11','u-1','นายเดชา สายบุญตั้ง','REC-2026-2194','cash','มัดจำอุปกรณ์'),('REC-2026-8369','BR-2026-0004','สถิตย์ ','deposit_payment',8000.00,'2026-06-10','u-1','นายเดชา สายบุญตั้ง','REC-2026-8369','cash','มัดจำอุปกรณ์'),('REC-2026-9213','BR-2026-0001','สมัย','deposit_payment',6000.00,'2026-06-10','u-1','นายเดชา สายบุญตั้ง','REC-2026-9213','cash','มัดจำอุปกรณ์'),('REC-2026-9673','BR-2026-0002','พิมพิลา','deposit_payment',6000.00,'2026-06-10','u-1','นายเดชา สายบุญตั้ง','REC-2026-9673','cash','มัดจำอุปกรณ์'),('REC-2026-9721','BR-2026-0003','ไสว','deposit_payment',6000.00,'2026-06-10','u-1','นายเดชา สายบุญตั้ง','REC-2026-9721','cash','มัดจำอุปกรณ์');
/*!40000 ALTER TABLE `payment_transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `system_settings`
--

DROP TABLE IF EXISTS `system_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `system_settings` (
  `id` int(11) NOT NULL DEFAULT '1',
  `systemName` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `systemSubName` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `systemLogo` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `contractTerms` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `paperSize` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `orgLatitude` decimal(10,6) NOT NULL,
  `orgLongitude` decimal(10,6) NOT NULL,
  `loginFeatureImage` longtext COLLATE utf8mb4_unicode_ci,
  `loginFeatureText` text COLLATE utf8mb4_unicode_ci,
  `orgAddress` text COLLATE utf8mb4_unicode_ci,
  `printTemplateConfig` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `system_settings`
--

LOCK TABLES `system_settings` WRITE;
/*!40000 ALTER TABLE `system_settings` DISABLE KEYS */;
INSERT INTO `system_settings` VALUES (1,'ศูนย์ยืม-คืนอุปกรณ์ทางการแพทย์','มูลนิธิโรงพยาบาลสมเด็จพระยุพราช สาขาด่านซ้าย','data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAMAAAD04JH5AAAACXBIWXMAAA7EAAAOxAGVKw4bAAADAFBMVEVHcEz//39/f3+qqv8uJBNnhHWJmUHNvjy3xlTZxkFgSSVwakO2sWizr12SiV/OwF3Ds2qanmPEuUtmZsyUnJS5tDKfqFyurqvHulGzsWDr3pG3pjaRtI22s4GqVVXO0EW3vlm4qkmssFObm5uem2tqdzefpKRwdU2lnmO2tWOjpEjBuUWrpoiipGGStKTSvTu+sYW3tGKUlGqpo0u7s0WRinTPw0uwrpi2tUV7e2JmiLsA/wCUf/+Jf1gBIYINZrIOZ7cCJIICJH4KX58JW50PZKUMYaQRZ6wLX6cQaLEMVpwBQZYRZqcFBAQOZK0GO5FvsM4BIH5YlqhzuNUFNo0CKIULXaVwtNEWZ7Bam60MYqxyqsUGSJgEMYkWYawSabkLUJpforoHH2IDLIdtmrXz3yVpm65YkadcnLYgX5v64ykMDRlbkKBvrsttortVh5x3ucpjkKwVL1Fnp8bm8OTq9ugYVpDPzTloq8k2V3bs4icrSW9ih58MUJBThI/v2i8IDTbk3Chbj5Tj1y4uRWArYIhuqb+SlolCRz8RLmz55yZympW5vjzl69xWeGvqvhGIx9Ty++6Ozt3s5it3tM5MeI8S0+Db2DpkqL51tMd3sM3azyzNxzWU1uN4vtfm0UJmho8eEgoPP4iGwdzj4DsUSo7w4kx4jlV0kXMhIi/t4zwAHXQGJXhxemqipUTu2jfrxCB0sMSg4u1rWDpHUT4XPnIkOVBZe4+msT/w22qMllylqkHfzWRLb42d2+UHFEyJiW0Q2+rsziqCudCEijRCY4Ly43E1OC/m6suo5e5vqLlDaGh6wtxzr7mo3edZc0ywlzRHOibAwKWplmTa4LzUqivYxW+hs2OjijZPanZ04NxNaVlsg1j574jw1lKGs8nIzbc8Z3zQxlOusJrbzJBc3uTktiFgeU9DXGJ1p6Wax8VRY0e8p2eJcj43WGeGZi+Hxs4PIkufeimjp4uKfFBlZ2h3gkOJpaHY1VFa1Nu8tJCgvXGHva3G9fjC5eLN3MLhKQAqAAAAPnRSTlMAAgID/v79/v7+/v6ac/74/f74BR/+/Ubkgf7+/psD/v7+5hJk/jD9Sqb+91+Y/vHQwzfW8iOqdeIfDwEMYocOvmwAAAWoaVRYdFhNTDpjb20uYWRvYmUueG1wAAAAAAA8P3hwYWNrZXQgYmVnaW49J++7vycgaWQ9J1c1TTBNcENlaGlIenJlU3pOVGN6a2M5ZCc/Pgo8eDp4bXBtZXRhIHhtbG5zOng9J2Fkb2JlOm5zOm1ldGEvJz4KPHJkZjpSREYgeG1sbnM6cmRmPSdodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjJz4KCiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0nJwogIHhtbG5zOkF0dHJpYj0naHR0cDovL25zLmF0dHJpYnV0aW9uLmNvbS9hZHMvMS4wLyc+CiAgPEF0dHJpYjpBZHM+CiAgIDxyZGY6U2VxPgogICAgPHJkZjpsaSByZGY6cGFyc2VUeXBlPSdSZXNvdXJjZSc+CiAgICAgPEF0dHJpYjpDcmVhdGVkPjIwMjYtMDYtMDU8L0F0dHJpYjpDcmVhdGVkPgogICAgIDxBdHRyaWI6RGF0YT57JnF1b3Q7ZG9jJnF1b3Q7OiZxdW90O0RBSExzQlRwNTNBJnF1b3Q7LCZxdW90O3VzZXImcXVvdDs6JnF1b3Q7VUFGeGhqS3hDZjQmcXVvdDssJnF1b3Q7YnJhbmQmcXVvdDs6JnF1b3Q7QkFHTlVUcHBaTVEmcXVvdDt9PC9BdHRyaWI6RGF0YT4KICAgICA8QXR0cmliOkV4dElkPjQ4OGNlODI1LWU0YjktNDVhMC05NzdkLTg1N2ExMTFlOGY4MjwvQXR0cmliOkV4dElkPgogICAgIDxBdHRyaWI6RmJJZD41MjUyNjU5MTQxNzk1ODA8L0F0dHJpYjpGYklkPgogICAgIDxBdHRyaWI6VG91Y2hUeXBlPjI8L0F0dHJpYjpUb3VjaFR5cGU+CiAgICA8L3JkZjpsaT4KICAgPC9yZGY6U2VxPgogIDwvQXR0cmliOkFkcz4KIDwvcmRmOkRlc2NyaXB0aW9uPgoKIDxyZGY6RGVzY3JpcHRpb24gcmRmOmFib3V0PScnCiAgeG1sbnM6ZGM9J2h0dHA6Ly9wdXJsLm9yZy9kYy9lbGVtZW50cy8xLjEvJz4KICA8ZGM6dGl0bGU+CiAgIDxyZGY6QWx0PgogICAgPHJkZjpsaSB4bWw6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','1. ผู้ยืมต้องหมั่นดูแลทำความสะอาดอุปกรณ์ให้อยู่ในสภาพพร้อมใช้งานเสมอ และระวังรักษาความเสียหาย\n2. กรณีส่งคืนหลังจากวันครบกำหนด หรืออุปกรณ์ชำรุดเสียหาย โรงพยาบาลจะพิจารณาหักค่าปรับตามสมควร\n    จากเงินค่าประกันของเสียหาย\n3. ห้ามผู้ยืมนำอุปกรณ์นี้ไปจำหน่าย ให้ผู้อื่นยืมต่อ หรือใช้ในเชิงพาณิชย์เป็นเด็ดขาด\n4. เมื่อได้รับการแจ้งเตือนก่อนวันหมดความยืม 7 วัน ผู้ยืมสามารถแจ้งความประสงค์ขยายสัญญาที่ศูนย์ยืมคืนฯ\n5.รับ-ส่งคืน อุปกรณ์ที่ศูนย์เครื่องมือแพทย์เท่านั้น วัน จันทร์- ศุกร์ เวลาราชการ 08.00-16.00 น.	\n   นายฐิติกร สุดตะนา     โทร 0863194725	นายอนุวัฒน์ ศรีชามก โทร.0636783132','A4',17.274530,101.157930,NULL,NULL,'เลขที่ 168 ม.3 ต.ด่านซ้าย อ.ด่านซ้าย จ.เลย 42120 | \nโทร 042-891314 , 086-3194725 , 063-6783132','{\"layoutStyle\":\"grid\",\"showIcons\":false,\"borrowerTitle\":\"ข้อมูลผู้ยืม (Borrower Details)\",\"patientTitle\":\"ข้อมูลผู้ป่วยที่ใช้งาน (Patient Status)\"}');
/*!40000 ALTER TABLE `system_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `username` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `citizenId` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` text COLLATE utf8mb4_unicode_ci,
  `disabled` tinyint(1) NOT NULL DEFAULT '0',
  `password` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_username_key` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('u-1','admin','นายเดชา สายบุญตั้ง','admin','0812632232','x-xxxx-xxxxx-xx-x','279 ม.2 ต.ด่านซ้าย อ.ด่านซ้าย จ.เลย',0,'@Dansai015'),('u-2','dcp02','น.ส.นิศากร เกิดแสง','admin','0821231099','x-xxxx-xxxxx-xx-x','เลขที่ 102 ม.12 ตำบลหนองไขว่ อำเภอหล่มสัก จังหวัดเพชรบูรณ์',0,'dcph11447'),('u-3','dcp03','นายสุรชัย สิทธิศักดิ์','admin','0821064279','x-xxxx-xxxxx-xx-x','เลขที่ 14 ม.1 ต.ด่านซ้าย อ.ด่านซ้าย จ.เลย',0,'dcph11447'),('u-4','pr01','น.ส.ศิริรัตน์ เจริญสุข','pr','0841373196','x-xxxx-xxxxx-xx-x','เลขที่ 171 ม.14 ต.ด่านซ้าย อ.ด่านซ้าย จ.เลย 42120',0,'dcph11447'),('u-5','pr02','น.ส.จุฑามาศ ปงคำเฟย','pr','0931237876','x-xxxx-xxxxx-xx-x','91 หมู่ 1 ต. ด่านซ้าย อ. ด่านซ้าย จ. เลย42120',0,'dcph11447'),('u-6','staff01','นายอนุวัฒน์ ศรีชามก','borrower','0636783132','x-xxxx-xxxxx-xx-x','79 ม.3 ต. กกสะทอน อ. ด่านซ้าย จ. เลย 42120',0,'dcph11447'),('u-7','sta01','นายอนุวัฒน์ ศรีชามก','staff','0636783132','x-xxxx-xxxxx-xx-x','79 ม.3 ต. กกสะทอน อ. ด่านซ้าย จ. เลย 42120',0,'dcph11447'),('u-8','sta02','นายฐิติกร สุดตะนา','admin','0863194725','x-xxxx-xxxxx-xx-x','เลขที่ 136 ม.9 ตำบลคอนสาร อำเภอคอนสาร',0,'dcph11447');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-06-12  6:49:44