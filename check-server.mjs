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
    
    console.log('Connected!');
    
    const os = await ssh.execCommand('uname -a');
    console.log('OS:', os.stdout);
    
    const node = await ssh.execCommand('node -v');
    console.log('Node:', node.stdout || 'Not installed');
    
    const npm = await ssh.execCommand('npm -v');
    console.log('NPM:', npm.stdout || 'Not installed');
    
    const mysql = await ssh.execCommand('mysql -V');
    console.log('MySQL:', mysql.stdout || 'Not installed');
    
    const docker = await ssh.execCommand('docker -v');
    console.log('Docker:', docker.stdout || 'Not installed');
    
    const pm2 = await ssh.execCommand('pm2 -v');
    console.log('PM2:', pm2.stdout || 'Not installed');

    ssh.dispose();
  } catch (error) {
    console.error('Connection failed:', error.message);
  }
}

main();
