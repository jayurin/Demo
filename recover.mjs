import { NodeSSH } from 'node-ssh';
import fs from 'fs';

const ssh = new NodeSSH();

async function recover() {
  try {
    await ssh.connect({
      host: '43.229.149.145',
      username: 'root',
      password: 'lEHQ^no8:-:I',
    });
    console.log('Connected to server');
    await ssh.getFile('c:\\Users\\sitha\\HosxpProject\\src\\components\\AnnouncementsView.tsx', '/root/HosxpProject/src/components/AnnouncementsView.tsx');
    console.log('Successfully recovered AnnouncementsView.tsx from server');
  } catch (err) {
    console.error('Error recovering file:', err);
  } finally {
    process.exit(0);
  }
}

recover();
