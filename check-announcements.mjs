import { NodeSSH } from 'node-ssh';

const ssh = new NodeSSH();

async function main() {
  try {
    await ssh.connect({
      host: '43.229.149.145',
      username: 'root',
      password: 'lEHQ^no8:-:I',
      readyTimeout: 10000
    });

    console.log('Connected to server...');

    // Check DB container name
    const containers = await ssh.execCommand('docker ps --format "{{.Names}}"');
    console.log('Running containers:', containers.stdout);

    // Check docker-compose env for DB credentials
    const envCheck = await ssh.execCommand('cat /root/HosxpProject/docker-compose.yml 2>/dev/null || cat /root/HosxpProject/docker-compose.yaml 2>/dev/null');
    console.log('docker-compose:', envCheck.stdout.substring(0, 500));

    // Check .env on server
    const envFile = await ssh.execCommand('cat /root/HosxpProject/.env 2>/dev/null');
    console.log('.env on server:', envFile.stdout);

    // Query with correct password
    const r = await ssh.execCommand(
      `docker exec hosxpproject_db_1 mysql -u root -p1234 medlend_v1 -e "SELECT CHAR_LENGTH(dashboardAnnouncements) as ann_length FROM system_settings LIMIT 1;" 2>&1`
    );
    console.log('Announcements data:', r.stdout || r.stderr);

    ssh.dispose();
  } catch (error) {
    console.error('Error:', error.message);
    ssh.dispose();
  }
}

main();
