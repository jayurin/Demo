import { NodeSSH } from 'node-ssh';
const ssh = new NodeSSH();
ssh.connect({ host: '43.229.149.145', username: 'root', password: 'lEHQ^no8:-:I' }).then(async () => {
    console.log('--- docker-compose down -v ---');
    const down = await ssh.execCommand('docker-compose down -v', { cwd: '/root/HosxpProject' });
    console.log(down.stdout, down.stderr);

    console.log('--- docker-compose up -d ---');
    const up = await ssh.execCommand('docker-compose up -d', { cwd: '/root/HosxpProject' });
    console.log(up.stdout, up.stderr);

    console.log('Waiting 30 seconds for DB to be healthy...');
    await new Promise(r => setTimeout(r, 30000));

    console.log('--- npx prisma db push ---');
    const push = await ssh.execCommand('docker-compose exec -T app npx prisma db push --accept-data-loss', { cwd: '/root/HosxpProject' });
    console.log(push.stdout, push.stderr);

    console.log('--- npx prisma db seed ---');
    const seed = await ssh.execCommand('docker-compose exec -T app npx prisma db seed', { cwd: '/root/HosxpProject' });
    console.log(seed.stdout, seed.stderr);

    ssh.dispose();
});
