import { NodeSSH } from 'node-ssh';

const ssh = new NodeSSH();

async function backup() {
  try {
    console.log('Connecting to server 43.229.149.145...');
    await ssh.connect({
      host: '43.229.149.145',
      username: 'root',
      password: 'lEHQ^no8:-:I',
      readyTimeout: 10000
    });
    
    console.log('Connected! Creating database backup...');
    const remoteDir = '/root/HosxpProject';
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFile = `backup-${timestamp}.sql`;
    
    // Dump database from the db container
    const dumpCmd = `docker-compose exec -T db mysqldump -uroot -p1234 medlend_v1 > ${backupFile}`;
    const result = await ssh.execCommand(dumpCmd, { cwd: remoteDir });
    
    if (result.stderr && !result.stderr.includes('Warning: Using a password on the command line interface can be insecure')) {
        console.error('Backup stderr:', result.stderr);
    }
    
    console.log(`Backup complete! Saved to ${remoteDir}/${backupFile}`);
    ssh.dispose();
  } catch (error) {
    console.error('Backup failed:', error.message);
    ssh.dispose();
  }
}

backup();
