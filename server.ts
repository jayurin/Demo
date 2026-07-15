import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import cron from 'node-cron';

const prisma = new PrismaClient();
const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

const sseClients: Set<any> = new Set();

function broadcast(event: string, payload?: any) {
  const data = JSON.stringify({ event, payload, ts: Date.now() });
  const msg = `event: ${event}\ndata: ${data}\n\n`;
  sseClients.forEach(res => {
    try { res.write(msg); } catch {}
  });
}

async function createAuditLog(
  action: string,
  entityType: string,
  entityId: string,
  entityName?: string,
  staffId?: string,
  staffName?: string,
  detail?: string
) {
  try {
    await prisma.auditLog.create({
      data: { action, entityType, entityId, entityName: entityName || '', staffId: staffId || 'system', staffName: staffName || 'ระบบ', detail: detail || '' }
    });
  } catch (e) {
    console.error('AuditLog error:', e);
  }
}

async function sendTelegramNotification(message: string) {
  let token = process.env.TELEGRAM_BOT_TOKEN;
  let chatId = process.env.TELEGRAM_CHAT_ID;

  try {
    const settings = await prisma.systemSettings.findUnique({ where: { id: 1 } });
    if (settings?.telegramToken) token = settings.telegramToken;
    if (settings?.telegramChatId) chatId = settings.telegramChatId;
  } catch (e) {
    console.error('Error fetching telegram settings from DB', e);
  }

  if (!token || !chatId) return;

  const url = `https://api.telegram.org/bot${token}/sendMessage`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: message, parse_mode: 'HTML' })
    });
    if (!res.ok) {
      console.error('Telegram notification failed:', await res.text());
    }
  } catch (err) {
    console.error('Error sending Telegram notification:', err);
  }
}

function formatThaiDate(dateStr: string) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    return 'วันที่ ' + d.toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch (e) {
    return dateStr;
  }
}

app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();
  res.write(`event: connected\ndata: {"ts":${Date.now()}}\n\n`);
  const hb = setInterval(() => { try { res.write(`: heartbeat\n\n`); } catch {} }, 25000);
  sseClients.add(res);
  req.on('close', () => { clearInterval(hb); sseClients.delete(res); });
});

const onlineUsers = new Map<string, number>();

app.post('/api/users/ping', (req, res) => {
  const { userId } = req.body;
  if (userId) {
    onlineUsers.set(userId, Date.now());
  }
  res.json({ success: true });
});

app.get('/api/users/online', (req, res) => {
  const now = Date.now();
  const activeIds = Array.from(onlineUsers.entries())
    .filter(([id, time]) => now - time < 10000)
    .map(([id]) => id);
  res.json(activeIds);
});

app.get('/api/users', async (req, res) => {
  try {
    const users = await prisma.user.findMany();
    res.json(users);
  } catch(err:any) { res.status(500).json({error:err.message}); }
});

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'กรุณากรอก Username และ Password' });
  try {
    const user = await prisma.user.findUnique({ where: { username } });
    const isPasswordValid = user && (user.password === password || (!user.password && password === '1234'));
    
    if (!user || !isPasswordValid) {
      return res.status(401).json({ error: 'Username หรือ Password ไม่ถูกต้อง' });
    }
    if (user.disabled) {
      return res.status(403).json({ error: 'บัญชีผู้ใช้นี้ถูกระงับการใช้งานชั่วคราว' });
    }
    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch(err:any) { res.status(500).json({error:err.message}); }
});

app.post('/api/users/register', async (req, res) => {
  const { name, phone, citizenId, address, username, role, password } = req.body;
  if (!name || !phone) return res.status(400).json({ error: 'Name and phone are required.' });
  const normalizedUsername = username || 'user_' + Math.floor(Math.random() * 10000);
  try {
    const count = await prisma.user.count();
    const newUser = await prisma.user.create({
      data: { id: 'u-' + (count + 1), username: normalizedUsername, name, role: role || 'borrower', phone, citizenId, address, disabled: false, password }
    });
    broadcast('data_updated');
    res.json(newUser);
  } catch(err:any) { res.status(500).json({error:err.message}); }
});

app.post('/api/users/save', async (req, res) => {
  const { id, username, name, role, phone, citizenId, address, disabled, password } = req.body;
  if (!name || !phone || !username) return res.status(400).json({ error: 'ชื่อจริง, เบอร์โทรศัพท์ และชื่อผู้ใช้จำเป็นต้องกรอก' });
  try {
    if (id) {
      const exists = await prisma.user.findFirst({ where: { username, id: { not: id } } });
      if (exists) return res.status(400).json({ error: 'ชื่อผู้ใช้นี้มีในระบบแล้ว' });

      const updateData: any = { username, name, role, phone, citizenId, address, disabled: !!disabled };
      if (password) updateData.password = password;
      const u = await prisma.user.update({ where: { id }, data: updateData });
      broadcast('data_updated'); res.json(u);
    } else {
      const exists = await prisma.user.findUnique({ where: { username } });
      if (exists) return res.status(400).json({ error: 'ชื่อผู้ใช้นี้มีในระบบแล้ว' });
      const count = await prisma.user.count();
      const u = await prisma.user.create({ data: { id: `u-${count+1}`, username, name, role, phone, citizenId, address, disabled: !!disabled, password: password || null } });
      broadcast('data_updated'); res.json(u);
    }
  } catch(err:any) { res.status(500).json({error:err.message}); }
});

app.get('/api/settings', async (req, res) => {
  try {
    const settings = await prisma.systemSettings.findUnique({ where: { id: 1 } });
    const payload = settings || { systemName: 'มูลนิธิโรงพยาบาลสมเด็จพระยุพราช', systemSubName: 'ศูนย์ยืม-คืนอุปกรณ์ทางการแพทย์ สาขาด่านซ้าย', telegramLink: '', telegramToken: '', telegramChatId: '' };
    res.json({
      ...payload,
      envTelegramToken: process.env.TELEGRAM_BOT_TOKEN || '',
      envTelegramChatId: process.env.TELEGRAM_CHAT_ID || ''
    });
  } catch(err:any) { res.status(500).json({error:err.message}); }
});

app.post('/api/settings', async (req, res) => {
  const { systemName, systemSubName, systemLogo, contractTerms, paperSize, orgLatitude, orgLongitude, orgAddress, printTemplateConfig, dashboardAnnouncements, roleMenuPermissions, telegramLink, telegramToken, telegramChatId } = req.body;
  if (!systemName) return res.status(400).json({ error: 'ต้องระบุชื่อระบบงาน' });
  try {
    const settings = await prisma.systemSettings.upsert({
      where: { id: 1 },
      update: { systemName, systemSubName, systemLogo, contractTerms, paperSize, orgLatitude, orgLongitude, orgAddress, printTemplateConfig, dashboardAnnouncements, roleMenuPermissions, telegramLink, telegramToken, telegramChatId },
      create: { id: 1, systemName, systemSubName, systemLogo, contractTerms, paperSize, orgLatitude, orgLongitude, orgAddress, printTemplateConfig, dashboardAnnouncements, roleMenuPermissions, telegramLink, telegramToken, telegramChatId }
    });
    broadcast('data_updated'); res.json(settings);
  } catch(err:any) { res.status(500).json({error:err.message}); }
});

// Dedicated endpoint for saving announcements only (avoids sending large systemLogo payload)
app.post('/api/announcements', async (req, res) => {
  const { dashboardAnnouncements } = req.body;
  try {
    const settings = await prisma.systemSettings.update({
      where: { id: 1 },
      data: { dashboardAnnouncements }
    });
    broadcast('data_updated'); res.json({ success: true, dashboardAnnouncements: settings.dashboardAnnouncements });
  } catch(err:any) { res.status(500).json({error:err.message}); }
});

// Dedicated endpoint for saving role menu permissions only
app.post('/api/permissions', async (req, res) => {
  const { roleMenuPermissions } = req.body;
  try {
    const settings = await prisma.systemSettings.update({
      where: { id: 1 },
      data: { roleMenuPermissions }
    });
    broadcast('data_updated'); res.json({ success: true, roleMenuPermissions: settings.roleMenuPermissions });
  } catch(err:any) { res.status(500).json({error:err.message}); }
});

app.get('/api/equipment', async (req, res) => {
  try {
    const equipment = await prisma.equipment.findMany({ where: { deletedAt: null }, include: { items: true } });
    const formatted = equipment.map(e => ({
      ...e,
      depositAmount: Number(e.depositAmount),
      items: e.items.map(i => ({ ...i, price: i.price ? Number(i.price) : undefined }))
    }));
    res.json(formatted);
  } catch(err:any) { res.status(500).json({error:err.message}); }
});

app.post('/api/equipment', async (req, res) => {
  const eq = req.body;
  if (!eq.name || !eq.type || !eq.depositAmount) return res.status(400).json({ error: 'Missing required equipment fields.' });
  try {
    const items = eq.items || [];
    const totalQty = items.length;
    const availableQty = items.filter((i: any) => i.itemStatus === 'available').length;
    if (eq.id) {
      const existing = await prisma.equipment.findUnique({ where: { id: eq.id } });
      await prisma.equipment.update({
        where: { id: eq.id },
        data: { name: eq.name, type: eq.type, description: eq.description || '', depositAmount: Number(eq.depositAmount), totalQty, availableQty, status: eq.status || 'active', imageUrl: eq.imageUrl }
      });
      await prisma.equipmentItem.deleteMany({ where: { equipmentId: eq.id } });
      if (items.length > 0) {
        await prisma.equipmentItem.createMany({
          data: items.map((item: any, idx: number) => ({ itemId: item.itemId || `${eq.id}-${String(idx + 1).padStart(3, '0')}`, equipmentId: eq.id, serialNumber: item.serialNumber, itemStatus: item.itemStatus || 'available', brand: item.brand, model: item.model, price: item.price ? Number(item.price) : null, notes: item.notes }))
        });
      }
      const staffId = eq.staffId || 'system';
      const staffName = eq.staffName || 'ระบบ';
      await createAuditLog('UPDATE', 'equipment', eq.id, eq.name, staffId, staffName, `แก้ไขข้อมูลอุปกรณ์: ${eq.name} (จำนวน ${totalQty} ชิ้น)`);
    } else {
      const newId = 'EQ-' + eq.type.substring(0, 3).toUpperCase() + '-' + Math.floor(100 + Math.random() * 900);
      await prisma.equipment.create({
        data: { id: newId, name: eq.name, type: eq.type, description: eq.description || '', depositAmount: Number(eq.depositAmount), totalQty, availableQty, status: eq.status || 'active', imageUrl: eq.imageUrl,
          items: { create: items.map((item: any, idx: number) => ({ itemId: item.itemId || `${newId}-${String(idx + 1).padStart(3, '0')}`, serialNumber: item.serialNumber || `SN-${Math.floor(1000 + Math.random() * 9000)}`, itemStatus: item.itemStatus || 'available', brand: item.brand, model: item.model, price: item.price ? Number(item.price) : null, notes: item.notes })) }
        }
      });
      const staffId = eq.staffId || 'system';
      const staffName = eq.staffName || 'ระบบ';
      await createAuditLog('CREATE', 'equipment', newId, eq.name, staffId, staffName, `เพิ่มอุปกรณ์ใหม่: ${eq.name} (${eq.type}) จำนวน ${totalQty} ชิ้น`);
    }
    broadcast('data_updated'); res.json({ success: true });
  } catch(err:any) { 
    if (err.code === 'P2002') {
      return res.status(400).json({ error: 'รหัสอ้างอิง (เลขอ้างอิง) หรือ ซีเรียลนัมเบอร์ ซ้ำกันในระบบ หรือมีการใส่เลขซ้ำกันในรายการ กรุณาตรวจสอบแล้วลองใหม่อีกครั้ง' });
    }
    res.status(500).json({error:err.message}); 
  }
});

// Soft delete equipment (mark as deleted, not permanent)
app.delete('/api/equipment/:id', async (req, res) => {
  const staffId = (req.query.staffId as string) || 'system';
  const staffName = (req.query.staffName as string) || 'ระบบ';
  try {
    const eq = await prisma.equipment.findUnique({ where: { id: req.params.id } });
    if (!eq) return res.status(404).json({ error: 'ไม่พบอุปกรณ์' });
    await prisma.equipment.update({ where: { id: req.params.id }, data: { deletedAt: new Date() } });
    await createAuditLog('DELETE', 'equipment', eq.id, eq.name, staffId, staffName, `ลบอุปกรณ์: ${eq.name} (Soft Delete)`);
    broadcast('data_updated'); res.json({ success: true });
  } catch(err:any) { res.status(404).json({ error: 'Equipment not found.' }); }
});

// Get soft-deleted equipment (admin only)
app.get('/api/equipment/deleted', async (req, res) => {
  try {
    const equipment = await prisma.equipment.findMany({ where: { deletedAt: { not: null } }, include: { items: true } });
    const formatted = equipment.map(e => ({
      ...e, depositAmount: Number(e.depositAmount),
      items: e.items.map(i => ({ ...i, price: i.price ? Number(i.price) : undefined }))
    }));
    res.json(formatted);
  } catch(err:any) { res.status(500).json({error:err.message}); }
});

// Restore soft-deleted equipment
app.post('/api/equipment/:id/restore', async (req, res) => {
  const { staffId, staffName } = req.body;
  try {
    const eq = await prisma.equipment.findUnique({ where: { id: req.params.id } });
    if (!eq) return res.status(404).json({ error: 'ไม่พบอุปกรณ์' });
    await prisma.equipment.update({ where: { id: req.params.id }, data: { deletedAt: null } });
    await createAuditLog('RESTORE', 'equipment', eq.id, eq.name, staffId || 'system', staffName || 'ระบบ', `กู้คืนอุปกรณ์: ${eq.name}`);
    broadcast('data_updated'); res.json({ success: true });
  } catch(err:any) { res.status(500).json({ error: err.message }); }
});

// Get audit logs
app.get('/api/audit-logs', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const entityType = req.query.entityType as string;
    const logs = await prisma.auditLog.findMany({
      where: entityType ? { entityType } : {},
      orderBy: { createdAt: 'desc' },
      take: limit
    });
    res.json(logs);
  } catch(err:any) { res.status(500).json({error:err.message}); }
});

// Backup endpoint — exports all data as JSON
app.get('/api/backup', async (req, res) => {
  const staffId = (req.query.staffId as string) || 'system';
  const staffName = (req.query.staffName as string) || 'ระบบ';
  try {
    const [users, equipment, transactions, payments, settings] = await Promise.all([
      prisma.user.findMany(),
      prisma.equipment.findMany({ include: { items: true } }),
      prisma.borrowTransaction.findMany({ include: { items: true } }),
      prisma.paymentTransaction.findMany(),
      prisma.systemSettings.findUnique({ where: { id: 1 } })
    ]);
    const backup = {
      exportedAt: new Date().toISOString(),
      exportedBy: staffName,
      version: '1.0',
      data: { users, equipment, transactions, payments, settings }
    };
    await createAuditLog('BACKUP', 'system', 'all', 'Backup ข้อมูลทั้งหมด', staffId, staffName, `Export backup สำเร็จ`);
    const now = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="medlend-backup-${now}.json"`);
    res.json(backup);
  } catch(err:any) { res.status(500).json({error:err.message}); }
});

// Restore backup endpoint
app.post('/api/backup/restore', async (req, res) => {
  const { data, staffId, staffName } = req.body;
  if (!data || !data.users || !data.equipment || !data.transactions || !data.payments || !data.settings) {
    return res.status(400).json({ error: 'รูปแบบไฟล์ Backup ไม่ถูกต้อง' });
  }
  try {
    await prisma.$transaction(async (tx) => {
      // 1. Delete all current data
      await tx.paymentTransaction.deleteMany({});
      await tx.borrowedItem.deleteMany({});
      await tx.borrowTransaction.deleteMany({});
      await tx.equipmentItem.deleteMany({});
      await tx.equipment.deleteMany({});
      await tx.user.deleteMany({});
      
      // 2. Insert new data
      if (data.users.length > 0) await tx.user.createMany({ data: data.users });
      
      if (data.equipment.length > 0) {
        const eqOnly = data.equipment.map((e: any) => { const { items, ...rest } = e; return rest; });
        await tx.equipment.createMany({ data: eqOnly });
        const allItems = data.equipment.flatMap((e: any) => e.items || []);
        if (allItems.length > 0) await tx.equipmentItem.createMany({ data: allItems });
      }

      if (data.transactions.length > 0) {
        const txsOnly = data.transactions.map((t: any) => { const { items, ...rest } = t; return rest; });
        await tx.borrowTransaction.createMany({ data: txsOnly });
        const allTxItems = data.transactions.flatMap((t: any) => t.items || []);
        if (allTxItems.length > 0) await tx.borrowedItem.createMany({ data: allTxItems });
      }

      if (data.payments.length > 0) await tx.paymentTransaction.createMany({ data: data.payments });
      
      if (data.settings) {
        await tx.systemSettings.upsert({ where: { id: 1 }, update: data.settings, create: { ...data.settings, id: 1 } });
      }
      
      await tx.auditLog.create({
        data: {
          action: 'RESTORE',
          entityType: 'system',
          entityId: 'all',
          entityName: 'Restore ข้อมูลทั้งหมด',
          staffId: staffId || 'system',
          staffName: staffName || 'ระบบ',
          detail: 'นำเข้าไฟล์ Backup ทับข้อมูลเดิม'
        }
      });
    }, { timeout: 30000 });
    
    broadcast('data_updated');
    res.json({ success: true, message: 'Restore ข้อมูลสำเร็จ' });
  } catch(err:any) {
    res.status(500).json({ error: err.message });
  }
});

// ========== AUTO BACKUP ==========
const backupDir = path.join(process.cwd(), 'data', 'backups');

app.get('/api/backups/auto', async (req, res) => {
  try {
    if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });
    const files = fs.readdirSync(backupDir).filter(f => f.endsWith('.json'));
    const backups = files.map(f => {
      const stats = fs.statSync(path.join(backupDir, f));
      return {
        filename: f,
        size: stats.size,
        createdAt: stats.mtime
      };
    }).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    res.json(backups);
  } catch(err:any) { res.status(500).json({error: err.message}); }
});

app.post('/api/backups/restore-auto', async (req, res) => {
  const { filename, staffId, staffName } = req.body;
  if (!filename) return res.status(400).json({ error: 'Filename is required' });
  
  const filePath = path.join(backupDir, filename);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'ไม่พบไฟล์ Backup นี้' });
  
  try {
    const text = fs.readFileSync(filePath, 'utf-8');
    const jsonData = JSON.parse(text);
    const data = jsonData.data;
    
    if (!data || !data.users || !data.equipment || !data.transactions || !data.payments || !data.settings) {
      return res.status(400).json({ error: 'รูปแบบไฟล์ Backup ไม่ถูกต้อง' });
    }
    
    await prisma.$transaction(async (tx) => {
      await tx.paymentTransaction.deleteMany({});
      await tx.borrowedItem.deleteMany({});
      await tx.borrowTransaction.deleteMany({});
      await tx.equipmentItem.deleteMany({});
      await tx.equipment.deleteMany({});
      await tx.user.deleteMany({});
      
      if (data.users.length > 0) await tx.user.createMany({ data: data.users });
      
      if (data.equipment.length > 0) {
        const eqOnly = data.equipment.map((e: any) => { const { items, ...rest } = e; return rest; });
        await tx.equipment.createMany({ data: eqOnly });
        const allItems = data.equipment.flatMap((e: any) => e.items || []);
        if (allItems.length > 0) await tx.equipmentItem.createMany({ data: allItems });
      }

      if (data.transactions.length > 0) {
        const txsOnly = data.transactions.map((t: any) => { const { items, ...rest } = t; return rest; });
        await tx.borrowTransaction.createMany({ data: txsOnly });
        const allTxItems = data.transactions.flatMap((t: any) => t.items || []);
        if (allTxItems.length > 0) await tx.borrowedItem.createMany({ data: allTxItems });
      }

      if (data.payments.length > 0) await tx.paymentTransaction.createMany({ data: data.payments });
      
      if (data.settings) {
        await tx.systemSettings.upsert({ where: { id: 1 }, update: data.settings, create: { ...data.settings, id: 1 } });
      }
      
      await tx.auditLog.create({
        data: {
          action: 'RESTORE',
          entityType: 'system',
          entityId: 'all',
          entityName: `Restore ข้อมูลอัตโนมัติจากไฟล์ ${filename}`,
          staffId: staffId || 'system',
          staffName: staffName || 'ระบบ',
          detail: 'นำเข้าไฟล์ Auto Backup ทับข้อมูลเดิม'
        }
      });
    }, { timeout: 30000 });
    
    broadcast('data_updated');
    res.json({ success: true, message: 'Restore ข้อมูลสำเร็จ' });
  } catch(err:any) {
    res.status(500).json({ error: err.message });
  }
});

// ========== DANGER ZONE: RESET ALL DATA ==========
app.post('/api/reset', async (req, res) => {
  const { confirm } = req.body;
  if (confirm !== 'RESET_ALL_DATA') {
    return res.status(400).json({ error: 'ต้องยืนยันด้วยรหัส RESET_ALL_DATA' });
  }
  try {
    await prisma.paymentTransaction.deleteMany({});
    await prisma.borrowedItem.deleteMany({});
    await prisma.borrowTransaction.deleteMany({});
    await prisma.equipmentItem.deleteMany({});
    await prisma.equipment.deleteMany({});
    // Keep admin user, delete all others
    await prisma.user.deleteMany({ where: { role: { not: 'admin' } } });
    broadcast('data_updated');
    res.json({ success: true, message: 'ล้างข้อมูลทั้งหมดเรียบร้อยแล้ว เหลือเฉพาะบัญชีแอดมิน' });
  } catch(err:any) { res.status(500).json({ error: err.message }); }
});


app.get('/api/transactions', async (req, res) => {
  try {
    const txs = await prisma.borrowTransaction.findMany({ include: { items: true } });
    const formatted = txs.map(t => ({
      ...t, depositPaid: Number(t.depositPaid), fineAmount: t.fineAmount ? Number(t.fineAmount) : undefined, refundAmount: t.refundAmount ? Number(t.refundAmount) : undefined, items: t.items.map(i => ({ ...i, deposit: Number(i.deposit) }))
    }));
    res.json(formatted);
  } catch(err:any) { res.status(500).json({error:err.message}); }
});

app.post('/api/transactions/borrow', async (req, res) => {
  const { borrowerTitle, borrowerName, borrowerLastName, borrowerPhone, borrowerCitizenId, borrowerAddress, patientTitle, patientName, patientLastName, patientAge, patientCitizenId, patientPhone, patientAddress, patientHealthScheme, patientProblemStance, patientRequesterType, patientLatitude, patientLongitude, patientRelation, items, dueDate, staffId, staffName, receiverName, receiverPhone, receiverDate, lendingStaffName, adviceEquipStatus, adviceUsage, adviceTroubleshoot, adviceReturn, clearTransactionId } = req.body;
  if (!borrowerName || !borrowerPhone || !patientName || !items || items.length === 0 || !dueDate) return res.status(400).json({ error: 'Please provide all required fields.' });

  try {
    if (clearTransactionId) {
      const oldTx = await prisma.borrowTransaction.findUnique({ where: { id: clearTransactionId }, include: { items: true } });
      if (oldTx) {
        for (const borrowed of oldTx.items) {
          await prisma.equipmentItem.update({ where: { itemId: borrowed.itemId }, data: { itemStatus: 'available' } });
          const eqItems = await prisma.equipmentItem.findMany({ where: { equipmentId: borrowed.equipmentId } });
          const avail = eqItems.filter(i => i.itemStatus === 'available').length;
          await prisma.equipment.update({ where: { id: borrowed.equipmentId }, data: { availableQty: avail } });
        }
        await prisma.borrowTransaction.delete({ where: { id: clearTransactionId } });
      }
    }

    const pseudoBorrowerId = borrowerCitizenId || borrowerPhone || `b_${Date.now()}`;

    const borrowedItemsList = [];
    let totalDeposit = 0;

    for (const requested of items) {
      const parentEq = await prisma.equipment.findUnique({ where: { id: requested.equipmentId }, include: { items: true } });
      if (!parentEq) return res.status(400).json({ error: `Equipment model ${requested.equipmentId} not found.` });
      let selectedItem = parentEq.items.find(i => i.itemStatus === 'available' && i.itemId === requested.itemId) || parentEq.items.find(i => i.itemStatus === 'available');
      if (!selectedItem) return res.status(400).json({ error: `ไม่พบเครื่องเปล่าที่พร้อมใช้สำหรับอุปกรณ์ ${parentEq.name}` });

      await prisma.equipmentItem.update({ where: { itemId: selectedItem.itemId }, data: { itemStatus: 'borrowed' } });
      const avail = parentEq.items.filter(i => i.itemStatus === 'available').length - 1;
      await prisma.equipment.update({ where: { id: parentEq.id }, data: { availableQty: avail } });

      borrowedItemsList.push({ equipmentId: parentEq.id, itemId: selectedItem.itemId, name: parentEq.name, serialNumber: selectedItem.serialNumber, deposit: parentEq.depositAmount });
      totalDeposit += Number(parentEq.depositAmount);
    }

    const today = new Date().toISOString().split('T')[0];
    const txCount = await prisma.borrowTransaction.count();
    const newTx = await prisma.borrowTransaction.create({
      data: {
        id: 'BR-2026-' + String(txCount + 1).padStart(4, '0'), borrowerId: pseudoBorrowerId, borrowerTitle, borrowerName, borrowerLastName, borrowerPhone, borrowerCitizenId, borrowerAddress, patientTitle, patientName, patientLastName, patientAge: patientAge?String(patientAge):null, patientCitizenId, patientPhone, patientAddress, patientHealthScheme, patientProblemStance, patientRequesterType, patientLatitude: patientLatitude?String(patientLatitude):null, patientLongitude: patientLongitude?String(patientLongitude):null, patientRelation, receiverName, receiverPhone, receiverDate: receiverDate || today, lendingStaffName: lendingStaffName || staffName || 'จุฑามาศ รักดี', adviceEquipStatus: !!adviceEquipStatus, adviceUsage: !!adviceUsage, adviceTroubleshoot: !!adviceTroubleshoot, adviceReturn: !!adviceReturn, staffId: staffId || 'u-2', staffName: staffName || 'จุฑามาศ รักดี', borrowDate: today, dueDate, status: 'pending_payment', depositPaid: 0, depositStatus: 'pending',
        items: { create: borrowedItemsList }
      },
      include: { items: true }
    });
    broadcast('data_updated');

    const eqNames = newTx.items.map((i: any) => i.name).join(', ');
    await createAuditLog('CREATE', 'transaction', newTx.id, `ยืม: ${newTx.borrowerName}`, staffId || 'system', staffName || 'ระบบ', `บันทึกคำขอยืมอุปกรณ์: ${eqNames} ให้ ${newTx.borrowerName} กำหนดคืน ${newTx.dueDate}`);
    sendTelegramNotification(
      `🚨 <b>มีการส่งคำขอยืมอุปกรณ์ใหม่</b>\n` +
      `<b>เลขสัญญา:</b> ${newTx.id}\n` +
      `<b>ผู้ยืม:</b> ${newTx.borrowerName}\n` +
      `<b>อุปกรณ์:</b> ${eqNames}\n` +
      `<b>กำหนดคืน:</b> ${formatThaiDate(newTx.dueDate)}`
    );

    res.json({ ...newTx, depositPaid: Number(newTx.depositPaid), items: newTx.items.map(i => ({ ...i, deposit: Number(i.deposit) })) });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

// ========== SAFE EDIT TRANSACTION (UPDATE IN-PLACE, NO DELETE+CREATE) ==========
app.patch('/api/transactions/:id/edit', async (req, res) => {
  const { id } = req.params;
  const {
    borrowerTitle, borrowerName, borrowerLastName, borrowerPhone, borrowerCitizenId, borrowerAddress,
    patientTitle, patientName, patientLastName, patientAge, patientCitizenId, patientPhone,
    patientAddress, patientHealthScheme, patientProblemStance, patientRequesterType,
    patientLatitude, patientLongitude, patientRelation,
    receiverName, receiverPhone, receiverDate, lendingStaffName,
    adviceEquipStatus, adviceUsage, adviceTroubleshoot, adviceReturn,
    items, dueDate, staffId, staffName
  } = req.body;

  if (!borrowerName || !borrowerPhone || !patientName || !items || items.length === 0 || !dueDate) {
    return res.status(400).json({ error: 'Please provide all required fields.' });
  }

  try {
    // 1. Find existing transaction
    const oldTx = await prisma.borrowTransaction.findUnique({ where: { id }, include: { items: true } });
    if (!oldTx) return res.status(404).json({ error: `ไม่พบรายการ ${id} ในระบบ` });
    if (oldTx.status === 'returned') return res.status(400).json({ error: 'ไม่สามารถแก้ไขรายการที่คืนแล้วได้' });

    // 2. Determine which itemIds were previously borrowed
    const oldItemIds = oldTx.items.map(i => i.itemId);
    const newItemIds = items.map((i: any) => i.itemId);

    // Items removed from edit — return to available
    const removedItemIds = oldItemIds.filter(id => !newItemIds.includes(id));
    // Items added in this edit — need to check availability
    const addedItems = items.filter((i: any) => !oldItemIds.includes(i.itemId));

    // 3. Release removed items back to available
    for (const itemId of removedItemIds) {
      const borrowed = oldTx.items.find(i => i.itemId === itemId);
      if (!borrowed) continue;
      await prisma.equipmentItem.update({ where: { itemId }, data: { itemStatus: 'available' } });
      const eqItems = await prisma.equipmentItem.findMany({ where: { equipmentId: borrowed.equipmentId } });
      const updatedCount = await prisma.equipmentItem.findMany({ where: { equipmentId: borrowed.equipmentId, itemStatus: 'available' } });
      await prisma.equipment.update({ where: { id: borrowed.equipmentId }, data: { availableQty: updatedCount.length + 1 } });
    }

    // 4. Lock newly added items
    const newBorrowedItemsList: any[] = [];
    for (const requested of addedItems) {
      const parentEq = await prisma.equipment.findUnique({ where: { id: requested.equipmentId }, include: { items: true } });
      if (!parentEq) return res.status(400).json({ error: `ไม่พบประเภทอุปกรณ์ ${requested.equipmentId}` });
      // prefer the specific itemId requested, fallback to any available
      let selectedItem = parentEq.items.find(i => i.itemStatus === 'available' && i.itemId === requested.itemId)
        || parentEq.items.find(i => i.itemStatus === 'available');
      if (!selectedItem) return res.status(400).json({ error: `ไม่มีเครื่อง ${parentEq.name} ว่างในคลัง` });
      await prisma.equipmentItem.update({ where: { itemId: selectedItem.itemId }, data: { itemStatus: 'borrowed' } });
      const avail = parentEq.items.filter(i => i.itemStatus === 'available').length - 1;
      await prisma.equipment.update({ where: { id: parentEq.id }, data: { availableQty: Math.max(0, avail) } });
      newBorrowedItemsList.push({ equipmentId: parentEq.id, itemId: selectedItem.itemId, name: parentEq.name, serialNumber: selectedItem.serialNumber, deposit: parentEq.depositAmount });
    }

    // 5. Rebuild the borrowed items list — delete old, insert updated set
    await prisma.borrowedItem.deleteMany({ where: { transactionId: id } });
    const finalItems = [
      // keep unchanged items from old transaction
      ...oldTx.items
        .filter(i => newItemIds.includes(i.itemId) && !addedItems.some((a: any) => a.itemId === i.itemId))
        .map(i => ({ equipmentId: i.equipmentId, itemId: i.itemId, name: i.name, serialNumber: i.serialNumber, deposit: i.deposit })),
      // add newly requested items
      ...newBorrowedItemsList
    ];

    // 6. Update the transaction fields + re-create items
    const pseudoBorrowerId = borrowerCitizenId || borrowerPhone || oldTx.borrowerId;
    const updatedTx = await prisma.borrowTransaction.update({
      where: { id },
      data: {
        borrowerId: pseudoBorrowerId,
        borrowerTitle, borrowerName, borrowerLastName, borrowerPhone,
        borrowerCitizenId: borrowerCitizenId || '',
        borrowerAddress,
        patientTitle, patientName, patientLastName,
        patientAge: patientAge ? String(patientAge) : null,
        patientCitizenId, patientPhone, patientAddress, patientHealthScheme,
        patientProblemStance, patientRequesterType,
        patientLatitude: patientLatitude ? String(patientLatitude) : null,
        patientLongitude: patientLongitude ? String(patientLongitude) : null,
        patientRelation,
        receiverName, receiverPhone,
        receiverDate: receiverDate || oldTx.receiverDate,
        lendingStaffName: lendingStaffName || staffName || oldTx.lendingStaffName,
        adviceEquipStatus: !!adviceEquipStatus,
        adviceUsage: !!adviceUsage,
        adviceTroubleshoot: !!adviceTroubleshoot,
        adviceReturn: !!adviceReturn,
        dueDate,
        items: { create: finalItems }
      },
      include: { items: true }
    });

    broadcast('data_updated');
    res.json({ ...updatedTx, depositPaid: Number(updatedTx.depositPaid), items: updatedTx.items.map(i => ({ ...i, deposit: Number(i.deposit) })) });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/citizens', async (req, res) => {
  try {
    const txs = await prisma.borrowTransaction.findMany({
      orderBy: { borrowDate: 'desc' }
    });
    
    const citizensMap = new Map();
    txs.forEach(tx => {
      const key = tx.borrowerCitizenId || tx.borrowerPhone;
      if (!citizensMap.has(key)) {
        citizensMap.set(key, {
          id: key,
          title: tx.borrowerTitle,
          firstName: tx.borrowerName,
          lastName: tx.borrowerLastName,
          phone: tx.borrowerPhone,
          citizenId: tx.borrowerCitizenId,
          address: tx.borrowerAddress,
          lastBorrowDate: tx.borrowDate
        });
      }
    });
    
    res.json(Array.from(citizensMap.values()));
  } catch(err:any) { res.status(500).json({error:err.message}); }
});

app.post('/api/transactions/:id/return', async (req, res) => {
  const txId = req.params.id;
  const { condition, fineAmount, fineDetails, staffId, staffName } = req.body;
  try {
    const tx = await prisma.borrowTransaction.findUnique({ where: { id: txId }, include: { items: true } });
    if (!tx) return res.status(404).json({ error: 'Transaction not found.' });
    if (tx.status === 'returned') return res.status(400).json({ error: 'Already returned.' });

    const today = new Date().toISOString().split('T')[0];
    const parsedFine = Number(fineAmount || 0);
    const refundValue = Math.max(0, Number(tx.depositPaid) - parsedFine);
    const depStatus = parsedFine > 0 ? 'fined_deducted' : 'refunded';

    const updatedTx = await prisma.borrowTransaction.update({
      where: { id: txId },
      data: { status: 'returned', returnDate: today, returnStaffId: staffId || 'u-2', returnStaffName: staffName || 'จุฑามาศ รักดี', conditionAtReturn: condition || 'good', fineAmount: parsedFine, fineDetails: fineDetails || '', refundAmount: refundValue, depositStatus: depStatus },
      include: { items: true }
    });

    for (const borrowed of tx.items) {
      let nextStatus = 'available';
      if (condition === 'damaged_major') nextStatus = 'damaged';
      else if (condition === 'damaged_minor') nextStatus = 'repair';
      await prisma.equipmentItem.update({ where: { itemId: borrowed.itemId }, data: { itemStatus: nextStatus, notes: condition !== 'good' ? `ชำรุด: ${fineDetails}` : undefined } });
      const eqItems = await prisma.equipmentItem.findMany({ where: { equipmentId: borrowed.equipmentId } });
      await prisma.equipment.update({ where: { id: borrowed.equipmentId }, data: { availableQty: eqItems.filter(i => i.itemStatus === 'available').length } });
    }

    if (parsedFine > 0) {
      await prisma.paymentTransaction.create({
        data: { id: 'REC-2026-F' + Math.floor(1000 + Math.random() * 9000), borrowId: tx.id, borrowerName: tx.borrowerName, type: 'fine_payment', amount: parsedFine, date: today, staffId: 'u-3', staffName: 'พิมพ์ทิพย์ เงินทอง', receiptNo: 'REC-F-' + Math.floor(100 + Math.random() * 900), paymentMethod: 'cash', notes: 'ค่าปรับความเสียหาย: ' + (fineDetails || 'ชำรุด') }
      });
    }
    if (refundValue > 0) {
      const refundRec = await prisma.paymentTransaction.create({
        data: { id: 'REF-2026-M' + Math.floor(1000 + Math.random() * 9000), borrowId: tx.id, borrowerName: tx.borrowerName, type: 'deposit_refund', amount: refundValue, date: today, staffId: 'u-3', staffName: 'พิมพ์ทิพย์ เงินทอง', receiptNo: 'REF-M-' + Math.floor(100 + Math.random() * 900), paymentMethod: 'transfer', notes: 'คืนเงินมัดจำ' }
      });
      await prisma.borrowTransaction.update({ where: { id: txId }, data: { refundReceiptNo: refundRec.receiptNo } });
    }
    broadcast('data_updated'); 
    
    const eqNames = tx.items.map((i: any) => i.name).join(', ');
    await createAuditLog('UPDATE', 'transaction', tx.id, `\u0e04\u0e37\u0e19: ${tx.borrowerName}`, staffId || 'system', staffName || '\u0e23\u0e30\u0e1a\u0e1a', `\u0e23\u0e31\u0e1a\u0e04\u0e37\u0e19\u0e2d\u0e38\u0e1b\u0e01\u0e23\u0e13\u0e4c: ${eqNames} \u0e08\u0e32\u0e01 ${tx.borrowerName} \u0e2a\u0e20\u0e32\u0e1e: ${condition || '\u0e1b\u0e01\u0e15\u0e34'} \u0e04\u0e48\u0e32\u0e1b\u0e23\u0e31\u0e1a: ${parsedFine}\u0e1a\u0e32\u0e17`);
    sendTelegramNotification(
      `🔄 <b>\u0e21\u0e35\u0e01\u0e32\u0e23\u0e23\u0e31\u0e1a\u0e04\u0e37\u0e19\u0e2d\u0e38\u0e1b\u0e01\u0e23\u0e13\u0e4c</b>\n` +
      `<b>\u0e40\u0e25\u0e02\u0e2a\u0e31\u0e0d\u0e0d\u0e32:</b> ${tx.id}\n` +
      `<b>\u0e1c\u0e39\u0e49\u0e22\u0e37\u0e21:</b> ${tx.borrowerName}\n` +
      `<b>\u0e2d\u0e38\u0e1b\u0e01\u0e23\u0e13\u0e4c:</b> ${eqNames}\n` +
      `<b>\u0e2a\u0e20\u0e32\u0e1e\u0e15\u0e2d\u0e19\u0e04\u0e37\u0e19:</b> ${condition || '\u0e1b\u0e01\u0e15\u0e34'}`
    );

    res.json(updatedTx);

  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.post('/api/transactions/:id/schedule-return', async (req, res) => {
  const { returnAppointmentDate, returnAppointmentNotes } = req.body;
  try {
    const tx = await prisma.borrowTransaction.update({ where: { id: req.params.id }, data: { returnAppointmentDate, returnAppointmentNotes } });
    broadcast('data_updated'); res.json(tx);
  } catch (err: any) { res.status(404).json({ error: 'Transaction not found.' }); }
});

app.post('/api/transactions/:id/update', async (req, res) => {
  const { 
    borrowerTitle, borrowerName, borrowerLastName, borrowerPhone, borrowerCitizenId, borrowerAddress, 
    patientTitle, patientName, patientLastName, patientAge, patientCitizenId, patientPhone, patientAddress, 
    patientHealthScheme, patientProblemStance, patientRequesterType, patientLatitude, patientLongitude, patientRelation, 
    receiverName, receiverPhone, receiverDate, lendingStaffName, 
    adviceEquipStatus, adviceUsage, adviceTroubleshoot, adviceReturn,
    borrowDate, dueDate, notes, returnAppointmentDate, returnAppointmentNotes, items 
  } = req.body;
  try {
    // If items changed, we need to release old items and reserve new ones
    if (items && Array.isArray(items)) {
      const oldTx = await prisma.borrowTransaction.findUnique({ where: { id: req.params.id }, include: { items: true } });
      if (oldTx) {
        // Free old items
        for (const borrowed of oldTx.items) {
          await prisma.equipmentItem.update({ where: { itemId: borrowed.itemId }, data: { itemStatus: 'available' } });
        }
        // Reserve new items
        for (const requested of items) {
          await prisma.equipmentItem.update({ where: { itemId: requested.itemId }, data: { itemStatus: 'borrowed' } });
        }
        
        // Re-sync availableQty for all involved equipment
        const eqIdsToSync = new Set([
          ...oldTx.items.map(i => i.equipmentId),
          ...items.map(i => i.equipmentId)
        ]);
        
        for (const eqId of eqIdsToSync) {
          const eqItems = await prisma.equipmentItem.findMany({ where: { equipmentId: eqId } });
          const avail = eqItems.filter(i => i.itemStatus === 'available').length;
          await prisma.equipment.update({ where: { id: eqId }, data: { availableQty: avail } });
        }
        
        // Delete old items and create new ones
        await prisma.borrowedItem.deleteMany({ where: { transactionId: req.params.id } });
      }
    }

    const tx = await prisma.borrowTransaction.update({
      where: { id: req.params.id },
      data: { 
        borrowerTitle, borrowerName, borrowerLastName, borrowerPhone, borrowerCitizenId, borrowerAddress, 
        patientTitle, patientName, patientLastName, patientAge: patientAge ? String(patientAge) : null, 
        patientCitizenId, patientPhone, patientAddress, patientHealthScheme, patientProblemStance, 
        patientRequesterType, patientLatitude: patientLatitude ? String(patientLatitude) : null, 
        patientLongitude: patientLongitude ? String(patientLongitude) : null, patientRelation, 
        receiverName, receiverPhone, receiverDate, lendingStaffName, 
        adviceEquipStatus: !!adviceEquipStatus, adviceUsage: !!adviceUsage, 
        adviceTroubleshoot: !!adviceTroubleshoot, adviceReturn: !!adviceReturn,
        borrowDate, dueDate, notes, returnAppointmentDate, returnAppointmentNotes,
        ...(items && Array.isArray(items) ? {
          items: {
            create: items.map(item => ({
              equipmentId: item.equipmentId,
              itemId: item.itemId,
              name: item.name,
              serialNumber: item.serialNumber,
              deposit: Number(item.deposit)
            }))
          }
        } : {})
      }
    });
    broadcast('data_updated'); res.json(tx);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

app.get('/api/payments', async (req, res) => {
  try {
    const py = await prisma.paymentTransaction.findMany();
    res.json(py.map(p => ({ ...p, amount: Number(p.amount) })));
  } catch(err:any) { res.status(500).json({error:err.message}); }
});

app.post('/api/payments/pay-deposit', async (req, res) => {
  const { borrowId, paymentMethod, customAmount, staffId, staffName } = req.body;
  if (!borrowId) return res.status(400).json({ error: 'Please choose borrow ID' });
  try {
    const tx = await prisma.borrowTransaction.findUnique({ where: { id: borrowId }, include: { items: true } });
    if (!tx) return res.status(404).json({ error: 'Transaction not found.' });
    if (tx.status !== 'pending_payment') return res.status(400).json({ error: 'Already verified' });

    let totalDeposit = tx.items.reduce((sum, item) => sum + Number(item.deposit), 0);
    if (customAmount !== undefined && customAmount !== null) {
      totalDeposit = Number(customAmount);
    }
    const receiptNo = 'REC-2026-' + Math.floor(1000 + Math.random() * 9000);
    const today = new Date().toISOString().split('T')[0];

    const updatedTx = await prisma.borrowTransaction.update({
      where: { id: borrowId },
      data: { status: 'borrowed', depositPaid: totalDeposit, depositStatus: 'paid', financeReceiptNo: receiptNo, financeStaffId: staffId || 'u-3', financeStaffName: staffName || 'พิมพ์ทิพย์ เงินทอง' }
    });

    const newPayment = await prisma.paymentTransaction.create({
      data: { id: receiptNo, borrowId: tx.id, borrowerName: tx.borrowerName, type: 'deposit_payment', amount: totalDeposit, date: today, staffId: staffId || 'u-3', staffName: staffName || 'พิมพ์ทิพย์ เงินทอง', receiptNo: receiptNo, paymentMethod: paymentMethod || 'transfer', notes: `มัดจำอุปกรณ์` }
    });
    broadcast('data_updated'); res.json({ transaction: updatedTx, payment: newPayment });
  } catch(err:any) { res.status(500).json({error:err.message}); }
});

app.post('/api/transactions/cancel', async (req, res) => {
  try {
    const tx = await prisma.borrowTransaction.findUnique({ where: { id: req.body.id }, include: { items: true } });
    if (!tx) return res.status(404).json({ error: 'Transaction not found.' });
    if (tx.status !== 'pending_payment') return res.status(400).json({ error: 'Only pending transactions can be canceled.' });

    const updatedTx = await prisma.borrowTransaction.update({ where: { id: tx.id }, data: { status: 'canceled' } });
    for (const borrowed of tx.items) {
      await prisma.equipmentItem.update({ where: { itemId: borrowed.itemId }, data: { itemStatus: 'available' } });
      const eqItems = await prisma.equipmentItem.findMany({ where: { equipmentId: borrowed.equipmentId } });
      await prisma.equipment.update({ where: { id: borrowed.equipmentId }, data: { availableQty: eqItems.filter(i => i.itemStatus === 'available').length } });
    }
    broadcast('data_updated'); res.json(updatedTx);
  } catch(err:any) { res.status(500).json({error:err.message}); }
});

app.post('/api/transactions/:id/notify-print', async (req, res) => {
  try {
    const tx = await prisma.borrowTransaction.findUnique({ where: { id: req.params.id }, include: { items: true } });
    if (!tx) return res.status(404).json({ error: 'Transaction not found.' });
    
    const eqNames = tx.items.map((i: any) => i.name).join(', ');
    sendTelegramNotification(
      `🖨️ <b>มีการพิมพ์สัญญายืมอุปกรณ์</b>\n` +
      `<b>เลขสัญญา:</b> ${tx.id}\n` +
      `<b>ผู้ยืม:</b> ${tx.borrowerName}\n` +
      `<b>อุปกรณ์:</b> ${eqNames}`
    );
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/stats', async (req, res) => {
  try {
    const stats = {
      totalEquipment: await prisma.equipmentItem.count(),
      availableEquipment: await prisma.equipmentItem.count({ where: { itemStatus: 'available' } }),
      borrowedEquipment: await prisma.equipmentItem.count({ where: { itemStatus: 'borrowed' } }),
      repairEquipment: await prisma.equipmentItem.count({ where: { itemStatus: 'repair' } }),
      pendingPaymentCount: await prisma.borrowTransaction.count({ where: { status: 'pending_payment' } }),
      approachingDueCount: 0,
      revenueDeposit: 0,
      revenueFines: 0
    };
    
    // Calculate simple financials
    const txs = await prisma.borrowTransaction.findMany({ where: { status: 'borrowed' } });
    stats.revenueDeposit = txs.reduce((sum, t) => sum + Number(t.depositPaid), 0);
    
    const pays = await prisma.paymentTransaction.findMany({ where: { type: 'fine_payment' } });
    stats.revenueFines = pays.reduce((sum, p) => sum + Number(p.amount), 0);

    const monthlyData = [
      { month: 'ม.ค.', borrowCount: 12, returnCount: 10, deposits: 14000, fines: 500 },
      { month: 'ก.พ.', borrowCount: 18, returnCount: 15, deposits: 22000, fines: 800 },
      { month: 'มี.ค.', borrowCount: 22, returnCount: 19, deposits: 31000, fines: 1000 },
      { month: 'เม.ย.', borrowCount: 29, returnCount: 25, deposits: 42000, fines: 1500 },
      { month: 'พ.ค.', borrowCount: await prisma.borrowTransaction.count(), returnCount: await prisma.borrowTransaction.count({where:{status:'returned'}}), deposits: stats.revenueDeposit, fines: stats.revenueFines }
    ];

    res.json({ stats, monthlyData });
  } catch(err:any) { res.status(500).json({error:err.message}); }
});

app.post('/api/reset-demo', async (req, res) => {
  res.status(400).json({ error: 'Feature disabled in Prisma version. Please use seed command.' });
});

async function startServer() {
  // Initialize Auto Backup Cron (Every night at midnight)
  cron.schedule('0 0 * * *', async () => {
    try {
      if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });
      const [users, equipment, transactions, payments, settings] = await Promise.all([
        prisma.user.findMany(),
        prisma.equipment.findMany({ include: { items: true } }),
        prisma.borrowTransaction.findMany({ include: { items: true } }),
        prisma.paymentTransaction.findMany(),
        prisma.systemSettings.findUnique({ where: { id: 1 } })
      ]);
      const backup = {
        exportedAt: new Date().toISOString(),
        exportedBy: 'Auto Backup System',
        version: '1.0',
        data: { users, equipment, transactions, payments, settings }
      };
      
      const now = new Date();
      // Format as YYYY-MM-DD
      const dateStr = now.toISOString().slice(0, 10);
      const filePath = path.join(backupDir, `auto-backup-${dateStr}.json`);
      fs.writeFileSync(filePath, JSON.stringify(backup, null, 2), 'utf-8');
      console.log(`[Auto Backup] Successfully created backup at ${filePath}`);
      
      // Cleanup old backups (keep 7 days)
      const files = fs.readdirSync(backupDir).filter(f => f.endsWith('.json'));
      const sevenDaysAgo = now.getTime() - (7 * 24 * 60 * 60 * 1000);
      files.forEach(f => {
        const fileP = path.join(backupDir, f);
        const stats = fs.statSync(fileP);
        if (stats.mtime.getTime() < sevenDaysAgo) {
          fs.unlinkSync(fileP);
          console.log(`[Auto Backup] Deleted old backup: ${f}`);
        }
      });
      
      await createAuditLog('BACKUP', 'system', 'all', 'Auto Backup ประจำวัน', 'system', 'ระบบอัตโนมัติ', 'ระบบสำรองข้อมูลอัตโนมัติสำเร็จ');
    } catch(err:any) {
      console.error('[Auto Backup] Failed:', err.message);
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => res.sendFile(path.join(distPath, 'index.html')));
  }
  app.listen(PORT, '0.0.0.0', () => console.log(`Server running on http://localhost:${PORT}`));
}
startServer();
