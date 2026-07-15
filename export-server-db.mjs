import { NodeSSH } from 'node-ssh';
import fs from 'fs';

const ssh = new NodeSSH();
ssh.connect({ host: '43.229.149.145', username: 'root', password: 'lEHQ^no8:-:I' }).then(async () => {
    console.log('Exporting database from server...');
    
    // Use mysqldump via docker exec
    const dump = await ssh.execCommand(
        'docker exec hosxpproject_db_1 mysqldump -uroot -p1234 medlend_v1 2>/dev/null',
        { cwd: '/root/HosxpProject' }
    );
    
    if (dump.stdout && dump.stdout.length > 100) {
        fs.writeFileSync('server-db-backup.sql', dump.stdout);
        console.log('✅ Backup saved to server-db-backup.sql (' + dump.stdout.length + ' bytes)');
    } else {
        console.log('❌ Backup failed or empty:', dump.stderr);
    }
    
    ssh.dispose();
});
