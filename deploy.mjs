import { NodeSSH } from 'node-ssh';
import path from 'path';

const ssh = new NodeSSH();

async function deploy() {
  try {
    console.log('Connecting to server 43.229.149.145...');
    await ssh.connect({
      host: '43.229.149.145',
      username: 'root',
      password: 'lEHQ^no8:-:I',
      readyTimeout: 10000
    });
    
    console.log('Connected! Uploading HosxpProject directory...');
    const localDir = process.cwd();
    const remoteDir = '/root/HosxpProject';

    // Create remote dir
    await ssh.execCommand(`mkdir -p ${remoteDir}`);

    const failed = [];
    const successful = [];
    
    await ssh.putDirectory(localDir, remoteDir, {
      recursive: true,
      concurrency: 10,
      tick: function(localPath, remotePath, error) {
        if (error) {
          failed.push(localPath);
        } else {
          successful.push(localPath);
        }
      },
      validate: function(itemPath) {
        const baseName = path.basename(itemPath);
        return baseName !== 'node_modules' && baseName !== 'dist' && baseName !== '.git' && !itemPath.includes('.gemini');
      }
    });

    console.log(`Upload complete. ${successful.length} successful, ${failed.length} failed.`);
    if (failed.length > 0) {
      console.log('Failed uploads:', failed);
    }

    console.log('Building and starting Docker containers on remote server...');
    const dockerUp = await ssh.execCommand('docker-compose up -d --build', { cwd: remoteDir });
    console.log('Docker Compose Up:', dockerUp.stdout, dockerUp.stderr);
    
    console.log('Waiting for DB to be healthy... (30 seconds)');
    await new Promise(r => setTimeout(r, 30000));
    
    console.log('Initializing database on remote server...');
    const pushResult = await ssh.execCommand('docker-compose exec -T app npx prisma db push', { cwd: remoteDir });
    console.log('Prisma Push:', pushResult.stdout, pushResult.stderr);

    console.log('Deployment complete! App is available at http://43.229.149.145');
    ssh.dispose();
  } catch (error) {
    console.error('Deployment failed:', error.message);
    ssh.dispose();
  }
}

deploy();
