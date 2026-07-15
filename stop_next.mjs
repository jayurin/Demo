import { NodeSSH } from 'node-ssh';
const ssh = new NodeSSH();
ssh.connect({ host: '43.229.149.145', username: 'root', password: 'lEHQ^no8:-:I' }).then(async () => {
    console.log('Stopping hosxp-next...');
    await ssh.execCommand('docker-compose down', { cwd: '/root/hosxp-next' });
    console.log('Starting HosxpProject...');
    await ssh.execCommand('docker-compose up -d', { cwd: '/root/HosxpProject' });
    console.log('Done!');
    ssh.dispose();
});
