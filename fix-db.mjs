import { NodeSSH } from 'node-ssh';
const ssh = new NodeSSH();

async function main() {
  await ssh.connect({
    host: '43.229.149.145',
    username: 'root',
    password: 'lEHQ^no8:-:I'
  });
  
  await ssh.execCommand("sed -i 's/mysql:8/mariadb:10.5/' docker-compose.yml", { cwd: '/root/HosxpProject' });
  await ssh.execCommand("docker-compose down -v", { cwd: '/root/HosxpProject' });
  
  console.log('Starting containers...');
  await ssh.execCommand("docker-compose up -d", { cwd: '/root/HosxpProject' });
  
  console.log('Waiting 20 seconds for MariaDB to initialize...');
  await new Promise(r => setTimeout(r, 20000));
  
  console.log('Running Prisma Push...');
  const push = await ssh.execCommand("docker-compose exec -T app npx prisma db push --accept-data-loss", { cwd: '/root/HosxpProject' });
  console.log(push.stdout, push.stderr);
  
  console.log('Running Prisma Seed...');
  const seed = await ssh.execCommand("docker-compose exec -T app npx prisma db seed", { cwd: '/root/HosxpProject' });
  console.log(seed.stdout, seed.stderr);
  
  ssh.dispose();
}

main();
