---
name: HosxpProject
description: ระบบบริหารจัดการการยืม-คืนอุปกรณ์ทางการแพทย์ระยะยาวที่บ้าน
colors:
  forest-primary: "#2e632e"
  forest-light: "#f0f7f0"
  earth-bg: "#faf7f4"
  earth-surface: "#fffdf9"
  earth-ink: "#352820"
  earth-muted: "#7d6050"
  terra-alert: "#c95e22"
  sand-accent: "#dbb86e"
typography:
  display:
    fontFamily: '"Sarabun", "Kanit", sans-serif'
    fontSize: "1.5rem"
    fontWeight: 700
  headline:
    fontFamily: '"Sarabun", "Kanit", sans-serif'
    fontSize: "1.25rem"
    fontWeight: 700
  title:
    fontFamily: '"Sarabun", "Kanit", sans-serif'
    fontSize: "1.1rem"
    fontWeight: 600
  body:
    fontFamily: '"Sarabun", "Kanit", sans-serif'
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: '"Sarabun", "Kanit", sans-serif'
    fontSize: "0.875rem"
    fontWeight: 500
rounded:
  md: "8px"
  lg: "12px"
  full: "9999px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.forest-primary}"
    textColor: "#fffdf9"
    rounded: "{rounded.full}"
    padding: "10px 24px"
---

# Design System: HosxpProject

## 1. Overview

**Creative North Star: "Modern Sanctuary"**

ระบบนี้นำเสนอสภาพแวดล้อมที่ปลอดภัย ทันสมัย และสบายตา โดยขจัดความรู้สึกซับซ้อน อึดอัด หรือทึบตันแบบระบบซอฟต์แวร์โรงพยาบาลยุคเก่าทิ้งไปทั้งหมด พื้นหลังใช้โทนสี Earth Tone ที่ให้ความรู้สึกเยียวยาและเป็นมิตร จับคู่กับการออกแบบที่แบนราบ (Flat by Default) เพื่อลดสิ่งรบกวนทางสายตา ข้อมูลถูกจัดเรียงอย่างสะอาดตา พร้อมกับการใช้ปุ่มและกล่องข้อความแบบโค้งมน (Soft & Friendly) ที่เข้าถึงง่าย ไม่น่ากลัว

ตัวระบบปฏิเสธการใช้ UI แบบ "AI-generated" ที่จำเจ (เช่น โครงสร้างการ์ดซ้อนการ์ดที่รกรุงรัง) แต่เน้นไปที่ความชัดเจนและตรงไปตรงมา

**Key Characteristics:**
- **Calm & Professional:** อบอุ่น สบายตา แต่ยังคงความน่าเชื่อถือ
- **Soft & Friendly:** โครงสร้างขอบโค้งมน ไร้ขอบคมที่แข็งกระด้าง
- **Intentional Restraint:** เรียบง่าย แบนราบ (Flat) ใช้เงาหรือมิติเมื่อจำเป็นเท่านั้น

## 2. Colors

โทนสีที่ให้ความรู้สึกเยียวยา ปลอดภัย และเป็นธรรมชาติ

### Primary
- **Forest Green** (#2E632E): สีหลักสำหรับปุ่ม การดำเนินการ (Call to Action) และการเน้นข้อมูลสำคัญ สื่อถึงความมีชีวิตชีวาและการเยียวยา

### Neutral
- **Earth Ink** (#352820): สีของข้อความหลัก ให้อ่านง่ายแต่ไม่แข็งกระด้างเท่าสีดำสนิท
- **Earth Muted** (#7D6050): สีข้อความรอง สำหรับคำอธิบายและข้อมูลที่ไม่ต้องการความโดดเด่นมาก
- **Earth Surface** (#FFFDF9): สีพื้นหลังของการ์ดและพื้นที่แสดงข้อมูล สว่างแต่อมน้ำตาลเล็กน้อย
- **Earth Background** (#FAF7F4): สีพื้นหลังสุดของเว็บไซต์ สบายตา ลดแสงสะท้อน

### Tertiary (Alert & Accent)
- **Terra Alert** (#C95E22): สีสำหรับสิ่งที่ต้องระวัง หรือข้อมูลแจ้งเตือน (Terracotta) ดูไม่รุนแรงเท่าสีแดงสด
- **Sand Accent** (#DBB86E): สีเน้นเสริม สำหรับจุดเด่นที่ต้องการความละมุนละม่อม

**The Earth Baseline Rule.**
ห้ามใช้พื้นหลังสีขาวบริสุทธิ์ (#FFFFFF) เป็นพื้นที่ส่วนใหญ่ ให้ใช้โทน Earth Surface หรือ Earth Background เสมอ เพื่อลดความล้าของสายตา

## 3. Typography

**Display Font:** Sarabun (with Kanit fallback)
**Body Font:** Sarabun (with Kanit fallback)

**Character:** อ่านง่าย สะอาดตา คุ้นเคยกับคนไทยด้วยฟอนต์แบบมีหัว (Sarabun) ผสมผสานกับความทันสมัยของการจัดวาง

### Hierarchy
- **Display** (700, 1.5rem, 1.3): ส่วนหัวข้อหลักสุดของหน้าจอ
- **Headline** (700, 1.25rem, 1.35): หัวข้อรอง สำหรับการ์ดหรือส่วนแยกของข้อมูล
- **Title** (600, 1.1rem, 1.4): หัวข้อย่อย
- **Body** (400, 1rem, 1.65): ข้อความทั่วไปและเนื้อหาหลัก ปรับบรรทัดให้โปร่งอ่านสบาย
- **Label** (500, 0.875rem): ข้อความประกอบฟิลด์กรอกข้อมูลหรือ Badge

**The Readable Weight Rule.**
ความหนาของตัวอักษรแบบ Bold ให้จำกัดที่ 600-700 เพื่อไม่ให้เนื้อหาที่เขียนด้วยภาษาไทยดูล้นหรือเบียดกันเกินไป

## 4. Elevation

**Flat by Default.** ระบบนี้ตั้งต้นด้วยดีไซน์แบนราบ (Flat) บนพื้นผิวด้าน (Matte) ไม่เน้นความลึกที่ซับซ้อน ความสำคัญของข้อมูลถูกขับเน้นด้วยช่องไฟ (Spacing) และสีพื้นหลังเป็นหลัก แทนการใช้ Drop shadow แบบหนาๆ

### Shadow Vocabulary
- **Hover Lift** (`box-shadow: 0 4px 12px rgba(46, 99, 46, 0.15)`): เงาฟุ้งแบบเบาบาง ใช้เฉพาะเวลานำเมาส์ไปชี้ที่ปุ่มสำคัญ เพื่อให้รับรู้ว่าสามารถโต้ตอบได้
- **Modal Overlay** (`background: rgba(53, 40, 32, 0.55); backdrop-filter: blur(4px)`): ใช้ฉากหลังสีน้ำตาลโปร่งแสงและเบลอ เพื่อดันให้ Modal ลอยขึ้นมาโดยไม่ต้องใช้เงาดำทึบ

## 5. Components

### Buttons
- **Shape:** โค้งมนแบบเต็มที่ (Pill-shape / Full rounded) ให้ความรู้สึกเป็นมิตรและนุ่มนวล
- **Primary:** พื้นหลังสี Forest Green ข้อความสีขาวอมครีม (Earth Surface)
- **Hover:** พื้นหลังเข้มขึ้นเล็กน้อย พร้อมขยับตัวขึ้น (Translate Y) และเกิดเงาเบาบาง

### Cards / Containers
- **Corner Style:** โค้งมนปานกลางถึงมาก (12px - 16px) เพื่อสอดรับกับความ Soft & Friendly
- **Background:** Earth Surface (#FFFDF9)
- **Border:** ไม่มีกรอบ หรือใช้กรอบสี Earth Muted อ่อนๆ (#DFD0BE)
- **Shadow Strategy:** ไม่มีเงา (Flat) ยกเว้นเฉพาะการ์ดที่ต้องการให้โดดเด่นสุดๆ จริงๆ

### Inputs / Fields
- **Style:** โค้งมน (8px), พื้นหลังสว่างกว่าพื้นเว็บเล็กน้อย, กรอบสีอ่อน
- **Focus:** ไม่มีขอบ Outline เรืองแสงน่าเกลียด แต่จะเป็นการเปลี่ยนสีกรอบให้เข้มขึ้น

### Modals
- **Style:** หน้าต่างจำกัดความสูง (max-height 90vh) พร้อมเนื้อหาที่เลื่อนได้ด้านใน เพื่อไม่ให้ล้นหน้าจอ ขอบโค้งมนตามคอนเซปต์

## 6. Do's and Don'ts

นำมาจากข้อควรระวังในการออกแบบ (Anti-references) ที่ตั้งไว้ใน PRODUCT.md อย่างเคร่งครัด

### Do:
- **Do** ใช้ระยะห่าง (Spacing) ให้โปร่งสบาย เพื่อความกระจ่างชัดของข้อมูล (Effortless Clarity)
- **Do** ใช้ความโค้งมน (Rounded) ในส่วนต่างๆ อย่างสม่ำเสมอ เพื่อให้เกิดความรู้สึก Soft & Friendly อย่างเป็นรูปธรรม
- **Do** ใส่ Micro-animations เฉพาะตอนเกิด State changes เช่น Hover หรือ Focus ให้ดูมีชีวิตชีวาแบบพอดี

### Don't:
- **Don't** ทำดีไซน์ระบบราชการยุคเก่า ห้ามใช้ขอบคม สี่เหลี่ยมแข็งๆ ทื่อๆ หรือสีฉูดฉาดแบบผิดธรรมชาติ
- **Don't** จัดองค์ประกอบหน้าจอให้ยัดเยียดหรือดูอัดแน่นเกินไป (Cluttered)
- **Don't** ใช้เส้นขอบแบบแถบสี (Side-stripe borders) ด้านซ้ายหรือขวาในการ์ด ซึ่งเป็นแพทเทิร์น AI ที่เชยและล้าสมัย
- **Don't** ซ้อนการ์ดลงในการ์ด (Nested cards) แบบซ้ำๆ จำเจเด็ดขาด ปล่อยให้พื้นผิวแบ่งด้วยพื้นที่ว่าง (Spacing) จะดีกว่า
