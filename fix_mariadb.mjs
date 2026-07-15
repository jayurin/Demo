import { NodeSSH } from 'node-ssh';
const ssh = new NodeSSH();
ssh.connect({ host: '43.229.149.145', username: 'root', password: 'lEHQ^no8:-:I' }).then(async () => {
    console.log('Switching to mariadb:10.5...');
    await ssh.execCommand("sed -i 's/mysql:8/mariadb:10.5/' docker-compose.yml", { cwd: '/root/HosxpProject' });
    console.log('Recreating db...');
    await ssh.execCommand("docker-compose up -d", { cwd: '/root/HosxpProject' });
    console.log('Waiting 10s...');
    await new Promise(r => setTimeout(r, 10000));
    console.log('Restarting app...');
    await ssh.execCommand("docker-compose restart app", { cwd: '/root/HosxpProject' });
    console.log('Done.');
    ssh.dispose();
});
