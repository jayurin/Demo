import fetch from 'node-fetch';

async function test() {
  const token = '8673530559:AAFpUyelfO3gXndfdpZczw15nmhAHjBswxY';
  const chatId = '-5559421084';
  const url = `https://api.telegram.org/bot${token}/sendMessage`;

  const messages = [
    `🚨 <b>มีการส่งคำขอยืมอุปกรณ์ใหม่</b>\n<b>เลขสัญญา:</b> BR-2026-0099\n<b>ผู้ยืม:</b> นาย สมมติ ทดสอบระบบ\n<b>อุปกรณ์:</b> เครื่องผลิตออกซิเจน 5 ลิตร, เตียงผู้ป่วย 3 ไก\n<b>กำหนดคืน:</b> วันที่ 14 ตุลาคม 2569`,
    `🔄 <b>มีการรับคืนอุปกรณ์</b>\n<b>เลขสัญญา:</b> BR-2026-0099\n<b>ผู้ยืม:</b> นาย สมมติ ทดสอบระบบ\n<b>อุปกรณ์:</b> เครื่องผลิตออกซิเจน 5 ลิตร, เตียงผู้ป่วย 3 ไก\n<b>สภาพตอนคืน:</b> ปกติ`,
    `🖨️ <b>มีการพิมพ์สัญญายืมอุปกรณ์</b>\n<b>เลขสัญญา:</b> BR-2026-0099\n<b>ผู้ยืม:</b> นาย สมมติ ทดสอบระบบ\n<b>อุปกรณ์:</b> เครื่องผลิตออกซิเจน 5 ลิตร, เตียงผู้ป่วย 3 ไก`
  ];

  for (const msg of messages) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text: msg, parse_mode: 'HTML' })
      });
      console.log('Status:', res.status, await res.text());
    } catch(e) {
      console.error(e);
    }
  }
}
test();
