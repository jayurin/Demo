import { NodeSSH } from 'node-ssh';
const ssh = new NodeSSH();
ssh.connect({ host: '43.229.149.145', username: 'root', password: 'lEHQ^no8:-:I' }).then(async () => {
    console.log('--- docker-compose ps ---');
    const ps = await ssh.execCommand('docker-compose ps', { cwd: '/root/HosxpProject' });
    console.log(ps.stdout, ps.stderr);

    console.log('--- docker-compose logs db ---');
    const logs = await ssh.execCommand('docker-compose logs --tail=50 db', { cwd: '/root/HosxpProject' });
    console.log(logs.stdout, logs.stderr);
    
    ssh.dispose();
});
