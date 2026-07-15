import { NodeSSH } from 'node-ssh';
import fs from 'fs';

const ssh = new NodeSSH();
ssh.connect({ host: '43.229.149.145', username: 'root', password: 'lEHQ^no8:-:I' }).then(async () => {
    console.log('Uploading updated docker-compose.yml...');
    await ssh.putFile('c:\\Users\\sitha\\HosxpProject\\docker-compose.yml', '/root/HosxpProject/docker-compose.yml');

    console.log('Recreating db container with new volume...');
    const down = await ssh.execCommand('docker-compose down', { cwd: '/root/HosxpProject' });
    console.log('Down:', down.stdout, down.stderr);
    
    const up = await ssh.execCommand('docker-compose up -d', { cwd: '/root/HosxpProject' });
    console.log('Started new stack:', up.stdout, up.stderr);
    
    console.log('Waiting 30 seconds for DB to be healthy...');
    await new Promise(r => setTimeout(r, 30000));
    
    console.log('Pushing schema...');
    const push = await ssh.execCommand('docker-compose exec -T app npx prisma db push --accept-data-loss', { cwd: '/root/HosxpProject' });
    console.log(push.stdout, push.stderr);
    
    console.log('Seeding DB...');
    const seed = await ssh.execCommand('docker-compose exec -T app npx prisma db seed', { cwd: '/root/HosxpProject' });
    console.log(seed.stdout, seed.stderr);
    
    ssh.dispose();
});
