import { NodeSSH } from 'node-ssh';
const ssh = new NodeSSH();
ssh.connect({ host: '43.229.149.145', username: 'root', password: 'lEHQ^no8:-:I' }).then(async () => {
    console.log('Pushing schema...');
    const push = await ssh.execCommand('docker-compose exec -T app npx prisma db push --accept-data-loss', { cwd: '/root/HosxpProject' });
    console.log(push.stdout, push.stderr);
    console.log('Seeding DB...');
    const seed = await ssh.execCommand('docker-compose exec -T app npx prisma db seed', { cwd: '/root/HosxpProject' });
    console.log(seed.stdout, seed.stderr);
    ssh.dispose();
});
