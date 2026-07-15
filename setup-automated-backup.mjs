import { NodeSSH } from 'node-ssh';
import fs from 'fs';

const ssh = new NodeSSH();

const setupBackup = async () => {
    try {
        console.log('Connecting to server...');
        await ssh.connect({ host: '43.229.149.145', username: 'root', password: 'lEHQ^no8:-:I' });
        
        console.log('Connected. Creating backup script...');
        
        const backupScriptContent = `#!/bin/bash
BACKUP_DIR="/root/db_backups"
mkdir -p "$BACKUP_DIR"
DATE=$(date +"%Y-%m-%d_%H-%M-%S")
FILE="$BACKUP_DIR/medlend_db_$DATE.sql"

# Dump the database
docker exec hosxpproject_db_1 mysqldump -uroot -p1234 medlend_v1 > "$FILE" 2>/dev/null

# Compress the SQL file
gzip "$FILE"

# Delete backups older than 7 days
find "$BACKUP_DIR" -type f -name "medlend_db_*.sql.gz" -mtime +7 -exec rm {} \\;
`;

        // Write the script to the server
        await ssh.execCommand(`cat << 'EOF' > /root/backup-db.sh\n${backupScriptContent}EOF`);
        
        // Make it executable
        await ssh.execCommand('chmod +x /root/backup-db.sh');
        
        console.log('Backup script created successfully at /root/backup-db.sh');
        
        console.log('Adding cron job...');
        // Add to crontab (Run every day at midnight)
        // Check if cronjob already exists to avoid duplicates
        const cronCheck = await ssh.execCommand('crontab -l');
        const currentCron = cronCheck.stdout;
        
        if (!currentCron.includes('/root/backup-db.sh')) {
            await ssh.execCommand('(crontab -l 2>/dev/null; echo "0 0 * * * /root/backup-db.sh") | crontab -');
            console.log('Cron job added successfully.');
        } else {
            console.log('Cron job already exists. Skipping.');
        }

        console.log('Running the first backup immediately to verify...');
        const testRun = await ssh.execCommand('/root/backup-db.sh');
        
        const verify = await ssh.execCommand('ls -lh /root/db_backups');
        console.log('Backup Directory Contents:\\n' + verify.stdout);

        console.log('✅ Automated daily backup setup is COMPLETE!');
    } catch (err) {
        console.error('❌ Setup failed:', err.message);
    } finally {
        ssh.dispose();
    }
};

setupBackup();
